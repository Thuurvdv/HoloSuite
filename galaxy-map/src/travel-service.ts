import {
  TRAVEL_ANIMATION_MS,
  TRAVEL_REQUEST_TIMEOUT_MS,
  getEffectiveObjectVisibility,
  normalizeMap,
  randomId
} from "./galaxy-model";
import { SOCKET_NAME } from "./constants";
import { escapeHtml, getHtmlElement } from "./dom-utils";
import { formatEstimate, fuelToStep, quoteSignature, quoteTravel, routeConnects, travelScope, type Course } from "./travel-calculator";
import { journeyEffects, nextEncounter, runJourneyEffects, travelLeg } from "./travel-effects";
import { gridGeometry, hexCenter, hexKey } from "./hex-grid";
import { fuelShortage, fuelStatus, lacksFuel, type TravelShip } from "./holodock-integration";
import { evaluateTravelApproval, getTravelElectorate, TRAVEL_APPROVAL_OPTIONS } from "./travel-approval";

declare const Dialog: any;
declare const game: any;
declare const ui: any;

interface TravelDependencies {
  onAnimation?: (payload: any) => void;
  onTravelCue?: (payload: any, cue: "depart" | "arrive" | "encounter") => void;
  getRawMap: (mapId: string) => any;
  setEncounter: (mapId: string, systemId: string, encounter: any) => Promise<any>;
  setCurrentSystem: (mapId: string, systemId: string) => Promise<any>;
  setCurrentObject: (mapId: string, systemId: string, objectId: string) => Promise<any>;
  getOpenMapViews: (mapId: string) => any[];
  getAppHtml: (app: any) => HTMLElement | null;
  getTravelShip?: () => TravelShip | null;
  spendTravelFuel?: (amount: number) => Promise<boolean>;
  notifyInfo: (message: string) => void;
  notifyError: (message: string) => void;
  getActiveUsers: () => any[];
  getPrimaryGM: () => any;
  isPrimaryGM: () => boolean;
}

export function createTravelService(deps: TravelDependencies) {
  const {
    getRawMap, setCurrentSystem, setCurrentObject, getOpenMapViews, getAppHtml,
    notifyInfo, notifyError, getActiveUsers, getPrimaryGM, isPrimaryGM
  } = deps;
  const getShip = () => deps.getTravelShip?.() ?? null;
  const pendingTravelRequests = new Map<string, any>();
  const promptedTravelRequests = new Set<string>();
  const travelRequestPrompts = new Map<string, any>();
  const latestTravelProgress = new Map<string, any>();

  const completedRequests = new Set<string>();
  const activeJourneys = new Set<string>();
  const remoteLegs = new Map<string, string>();

  function getScope(mapId: string, systemId: string, destination: string, player: boolean, resume?: any) {
    const raw = getRawMap(mapId);
    if (!raw) return null;
    const map = normalizeMap(raw);
    if (resume) {
      const current = map.currentLocation.encounter;
      if (current?.requestId !== resume.requestId || current.step !== resume.step || map.currentLocation.systemId !== systemId) return null;
      // Reconstruct the approved trip without moving the saved party marker.
      map.currentSystemId = systemId || current.origin;
      map.currentLocation = {systemId: map.currentSystemId, objectId: systemId ? current.origin : ""};
    }
    const scope = travelScope(map, systemId, destination, player);
    return scope ? { ...scope, map } : null;
  }

  function locationPayload(scope: any, systemId: string, player: boolean) {
    const name = (marker: any) => player && marker.status === "undiscovered" ? "???" : marker.name;
    return {
      travelScope: systemId ? "object" : "system", systemId,
      fromSystemId: systemId || scope.from.id, toSystemId: systemId || scope.to.id,
      fromObjectId: systemId ? scope.from.id : "", toObjectId: systemId ? scope.to.id : "",
      fromName: name(scope.from), toName: name(scope.to)
    };
  }

  function defaultCourse(scope: NonNullable<ReturnType<typeof getScope>>, player: boolean): Course {
    const route = scope.owner.routes.find((candidate: any) => routeConnects(candidate, scope.from.id, scope.to.id)
      && (!player || candidate.visibility === "players"));
    if (route) return { routeId: route.id };
    return { strategy: "direct", profileId: "default" };
  }

  function requestJourney(mapId: string, systemId: string, destination: string, course?: Course) {
    const scope = getScope(mapId, systemId, destination, true);
    if (!scope) { notifyError("The origin or travel destination is unavailable."); return null; }
    if (!getPrimaryGM()) { notifyError("A GM must be online to approve player travel."); return null; }
    const selected = course ?? defaultCourse(scope, true);
    let unavailable = "No route is available to that destination.";
    const quote = quoteTravel(scope.owner, scope.from, scope.to, selected, {
      ...scope, onUnavailable: message => { unavailable = message; }
    });
    if (!quote) { notifyError(unavailable); return null; }
    const shortage = fuelShortage(getShip(), quote);
    if (shortage) { notifyError(shortage); return null; }
    const request = {
      action: "travel-request", requestId: randomId("travel"), mapId, ...locationPayload(scope, systemId, true),
      requesterId: game.user.id, course: selected, quote: quoteSignature(quote)
    };
    game.socket.emit(SOCKET_NAME, request);
    notifyInfo(`Travel request sent: ${request.fromName} to ${request.toName}.`);
    return request;
  }

  function requestTravelToSystem(mapId: string, destinationSystemId: string, course?: Course) {
    return requestJourney(mapId, "", destinationSystemId, course);
  }

  function requestTravelToObject(mapId: string, systemId: string, destinationObjectId: string, course?: Course) {
    return requestJourney(mapId, systemId, destinationObjectId, course);
  }

  function updateTravelPrompt(requestId: string, progress: any) {
    if (!progress) return;
    latestTravelProgress.set(requestId, progress);
    const root = travelRequestPrompts.get(requestId)?.root;
    if (!root) return;
    const count = root.querySelector("[data-travel-progress-count]");
    const pending = root.querySelector("[data-travel-progress-pending]");
    const bar = root.querySelector("[data-travel-progress-bar]");
    if (count) count.textContent = `${progress.acceptedCount} of ${progress.requiredApprovals} approvals`;
    if (pending) pending.textContent = progress.pendingNames?.length ? `Waiting for: ${progress.pendingNames.join(", ")}` : "All votes received";
    if (bar) bar.style.width = `${Math.min(100, (progress.acceptedCount / Math.max(1, progress.requiredApprovals)) * 100)}%`;
  }

  function promptForTravelRequest(payload: any) {
    if (!payload?.requestId || payload.requesterId === game.user?.id || !payload.voterIds?.includes(game.user?.id)) return;
    if (promptedTravelRequests.has(payload.requestId)) return;
    promptedTravelRequests.add(payload.requestId);
    let responded = false;
    let resolved = false;
    let dialog: any = null;
    const respond = (accepted: boolean) => {
      if (responded) return;
      responded = true;
      const vote = { action: "travel-vote", requestId: payload.requestId, mapId: payload.mapId,
        userId: game.user.id, userName: game.user.name, accepted };
      game.socket.emit(SOCKET_NAME, vote);
      handleTravelVote(vote);
    };
    const shipFuel = fuelStatus(getShip(), {
      fuel: (isPrimaryGM() ? pendingTravelRequests.get(payload.requestId)?.fullFuel : null) ?? payload.fuel, fuelLabel: payload.fuelLabel
    });
    const modeLabel = TRAVEL_APPROVAL_OPTIONS.find(option => option.value === payload.approvalMode)?.label ?? "Unanimous agreement";
    dialog = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${escapeHtml(payload.requesterName)}</strong> wants to travel on <strong>${escapeHtml(payload.mapTitle)}</strong>.</p>
        <p>${escapeHtml(payload.fromName)} &rarr; ${escapeHtml(payload.toName)}</p>
        <p class="gmf-travel-request__meta">${escapeHtml((isPrimaryGM() ? pendingTravelRequests.get(payload.requestId)?.fullEstimate : null) ?? payload.estimate)}
          ${payload.systemId && payload.hex ? " · Uses saved orbit positions" : ""}
          ${payload.hex ? (isPrimaryGM() ? " · GM calculation" : " · Known sectors") : ""}</p>
        ${shipFuel ? `<p class="gmf-travel-request__meta">${escapeHtml(shipFuel)}</p>` : ""}
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${escapeHtml(modeLabel)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (html: any) => {
        const root = getHtmlElement(html);
        const state = travelRequestPrompts.get(payload.requestId);
        if (state) state.root = root;
        updateTravelPrompt(payload.requestId, latestTravelProgress.get(payload.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => respond(true) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => respond(false) }
      },
      default: "accept",
      close: () => { travelRequestPrompts.delete(payload.requestId); if (!resolved) respond(false); }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) });
    travelRequestPrompts.set(payload.requestId, { root: null, resolve: () => { resolved = true; responded = true; dialog?.close(); } });
    dialog.render(true);
  }

  const isPrimaryGMMessage = (payload: any) => Boolean(payload?.coordinatorId && payload.coordinatorId === getPrimaryGM()?.id);

  function getTravelProgressPayload(pending: any) {
    const evaluation = evaluateTravelApproval(pending);
    return {
      action: "travel-progress", requestId: pending.requestId, mapId: pending.mapId, requesterId: pending.requesterId,
      approvalMode: pending.approvalMode, acceptedCount: evaluation.acceptedCount, declinedCount: evaluation.declinedCount,
      requiredApprovals: evaluation.required, participantCount: pending.participantCount,
      pendingNames: evaluation.pendingIds.map((id: string) => pending.voterNames?.[id] || "Navigator"), coordinatorId: game.user.id
    };
  }

  function broadcastTravelProgress(pending: any) {
    const progress = getTravelProgressPayload(pending);
    updateTravelPrompt(pending.requestId, progress);
    game.socket.emit(SOCKET_NAME, progress);
    return progress;
  }

  function handleTravelProgress(payload: any) {
    if (!payload?.requestId || !isPrimaryGMMessage(payload)) return;
    const previous = latestTravelProgress.get(payload.requestId);
    updateTravelPrompt(payload.requestId, payload);
    if (payload.requesterId === game.user?.id && (!previous || previous.acceptedCount !== payload.acceptedCount || previous.declinedCount !== payload.declinedCount)) {
      const waiting = payload.pendingNames?.length ? ` Waiting for ${payload.pendingNames.join(", ")}.` : "";
      ui.notifications?.info(`Travel vote: ${payload.acceptedCount}/${payload.requiredApprovals} approvals.${waiting}`);
    }
  }

  function courseFrom(value: any): Course | null {
    if (!value || typeof value !== "object"
      || (value.routeId !== undefined && (typeof value.routeId !== "string" || value.routeId.length > 200))
      || (value.profileId !== undefined && (typeof value.profileId !== "string" || value.profileId.length > 80))
      || (value.strategy !== undefined && !["direct", "shortest", "fuel", "fastest"].includes(value.strategy))) return null;
    return { routeId: value.routeId, profileId: value.profileId, strategy: value.strategy, waypoints: value.waypoints };
  }

  function validateJourney(mapId: string, systemId: string, destination: string, course: Course, player: boolean, resume?: any) {
    const scope = getScope(mapId, systemId, destination, player, resume);
    if (!scope || (!course.routeId && !scope.owner.navigation.grid.enabled)) return null;
    const publicQuote = quoteTravel(scope.owner, scope.from, scope.to, course, scope);
    if (!publicQuote) return null;
    const actualObjects = systemId ? scope.owner.objects : undefined;
    const actual = player && publicQuote.hex
      ? quoteTravel(scope.owner, scope.from, scope.to, course, {
        objects: actualObjects, approvedPath: course.routeId ? undefined : publicQuote.path
      })
      : publicQuote;
    if (!actual || actual.path.length !== publicQuote.path.length
      || actual.path.some((hex, index) => hex.q !== publicQuote.path[index].q || hex.r !== publicQuote.path[index].r)) return null;
    const navigation = scope.owner.navigation;
    const snapshot = JSON.stringify([scope.from.id, scope.from.visibility, scope.to.visibility, scope.to.primaryObjectId,
      scope.map.travelApprovalMode, quoteSignature(publicQuote), quoteSignature(actual),
      actual.hex ? gridGeometry(navigation.grid) : "", actual.points, journeyEffects(navigation, actual)]);
    const itinerary = JSON.stringify([gridGeometry(navigation.grid), actual.path.map(hexKey), actual.points]);
    if (resume && (resume.itinerary !== itinerary || !actual.path[resume.step])) return null;
    return { scope, publicQuote, actual, navigation, snapshot, itinerary };
  }

  function remainingFuel(validation: NonNullable<ReturnType<typeof validateJourney>>, course: Course, after: number) {
    return validation.actual.fuel - fuelToStep(validation.scope.owner, validation.actual, course, after);
  }

  /** The full price can include sectors players do not know about, so they only get numbers they could work out. */
  function fuelRejection(validation: NonNullable<ReturnType<typeof validateJourney>>, course: Course, after: number, player: boolean) {
    const ship = getShip();
    const fuel = remainingFuel(validation, course, after);
    if (!lacksFuel(ship, fuel)) return null;
    const gmReason = fuelShortage(ship, { fuel, fuelLabel: validation.actual.fuelLabel });
    const isPrivate = player && (after || validation.publicQuote.fuel !== validation.actual.fuel);
    return { gmReason, reason: isPrivate ? `${ship!.name} does not have enough fuel for this trip.` : gmReason };
  }

  function trackTravelRequest(payload: any) {
    if (!isPrimaryGM() || typeof payload?.requestId !== "string" || !payload.requestId || payload.requestId.length > 80
      || pendingTravelRequests.has(payload.requestId) || completedRequests.has(payload.requestId)) return null;
    const requester = getActiveUsers().find(user => user.id === payload.requesterId && !user.isGM);
    if (!requester || typeof payload.mapId !== "string") return null;
    const systemId = payload.travelScope === "object" ? payload.systemId : "";
    if (payload.travelScope === "object" && (typeof systemId !== "string" || !systemId)) return null;
    const destination = systemId ? payload.toObjectId : payload.toSystemId;
    const origin = systemId ? payload.fromObjectId : payload.fromSystemId;
    const course = courseFrom(payload.course);
    const validation = course && validateJourney(payload.mapId, systemId, destination, course, true);
    const busy = activeJourneys.has(payload.mapId) || [...pendingTravelRequests.values()].some(pending => pending.mapId === payload.mapId);
    const staleQuote = validation && validation.scope.from.id === origin && quoteSignature(validation.publicQuote) !== payload.quote;
    if (busy || !validation || validation.scope.from.id !== origin || staleQuote) {
      rejectTravelRequest({ requestId: payload.requestId, mapId: payload.mapId },
        { reason: busy ? "Another journey is already pending on this map."
          : staleQuote ? "The travel estimate changed. Review it and try again."
          : "That route is no longer available. Choose a route and try again." });
      return null;
    }
    const shortage = fuelRejection(validation, course, 0, true);
    if (shortage) {
      rejectTravelRequest({ requestId: payload.requestId, mapId: payload.mapId }, shortage);
      return null;
    }
    const { scope, publicQuote, actual, snapshot } = validation;
    const electorate = getTravelElectorate(getActiveUsers(), requester.id, getPrimaryGM(), scope.map.travelApprovalMode);
    const pending = {
      action: "travel-ballot", requestId: payload.requestId, mapId: scope.map.id, mapTitle: scope.map.title,
      ...locationPayload(scope, systemId, true), requesterId: requester.id, requesterName: requester.name, coordinatorId: game.user.id,
      estimate: formatEstimate(publicQuote), fullEstimate: formatEstimate(actual), hex: actual.hex,
      fuel: publicQuote.fuel, fullFuel: actual.fuel, fuelLabel: publicQuote.fuelLabel,
      ...electorate, accepted: new Set(), declined: new Set(), course, snapshot, player: true,
      timeoutId: globalThis.setTimeout(() => {
        const current = pendingTravelRequests.get(payload.requestId);
        if (current) rejectTravelRequest(current, { reason: "Travel request timed out." });
      }, TRAVEL_REQUEST_TIMEOUT_MS)
    };
    pendingTravelRequests.set(pending.requestId, pending);
    broadcastTravelProgress(pending);
    const { fullEstimate, fullFuel, snapshot: privateSnapshot, timeoutId, accepted, declined, course: privateCourse, ...ballot } = pending;
    return ballot;
  }

  function animateTravelOnOpenMaps(payload: any) {
    const map = normalizeMap(getRawMap(payload.mapId));
    const objectTravel = payload.travelScope === "object";
    const travelSystem = objectTravel ? map.systems.find((system: any) => system.id === payload.systemId) : null;
    const from = objectTravel ? travelSystem?.objects.find((object: any) => object.id === payload.fromObjectId)
      : map.systems.find((system: any) => system.id === payload.fromSystemId);
    const to = objectTravel ? travelSystem?.objects.find((object: any) => object.id === payload.toObjectId)
      : map.systems.find((system: any) => system.id === payload.toSystemId);
    if (!from || !to) return;
    if ((payload.stopping || payload.resuming) && (!Array.isArray(payload.points) || payload.points.length < 2 ||
      !payload.points.every((p: any) => Number.isFinite(p?.x) && Number.isFinite(p?.y)))) return;
    try { deps.onAnimation?.(payload); }
    catch (error) { console.warn("Galaxy Map | Immersive animation failed", error); }
    getOpenMapViews(payload.mapId).forEach(app => {
      const html = getAppHtml(app);
      if (!html) return;
      if (objectTravel) { if (app.activeSystemId !== travelSystem.id) return; app.selectedObjectId = to.id; }
      else {
        if (app.activeSystemId) return;
        app.selectedSystemId = to.id;
      }
      app.selectedRouteId = null;
      // A GM-only course can still play locally on GM views.
      if (app.playerMode && (map.visibility !== "players" || (objectTravel && travelSystem.visibility !== "players")
        || (objectTravel ? [from, to].some(marker => getEffectiveObjectVisibility(travelSystem, marker) !== "players")
          : [from, to].some(marker => marker.visibility !== "players")))) return;
      app._animateShipTravel?.(payload.resuming ? payload.points[0] : from,
        payload.stopping ? payload.points.at(-1) : to, html, payload.points);
    });
  }

  function handleTravelAnimation(payload: any) {
    if (!isPrimaryGMMessage(payload) || payload.coordinatorId === game.user?.id ||
      typeof payload.mapId !== "string" || typeof payload.requestId !== "string" ||
      remoteLegs.get(payload.mapId) === payload.requestId) return;
    remoteLegs.set(payload.mapId, payload.requestId);
    animateTravelOnOpenMaps(payload);
    deps.onTravelCue?.(payload, "depart");
  }

  function handleTravelResult(payload: any) {
    if (!isPrimaryGMMessage(payload) || payload.coordinatorId === game.user?.id ||
      !remoteLegs.has(payload.mapId) || remoteLegs.get(payload.mapId) !== payload.requestId) return;
    remoteLegs.delete(payload.mapId);
    deps.onTravelCue?.(payload, payload.stopping ? "encounter" : "arrive");
  }

  function clearRequest(pending: any) {
    pendingTravelRequests.delete(pending.requestId);
    if (pending.timeoutId) globalThis.clearTimeout(pending.timeoutId);
    promptedTravelRequests.delete(pending.requestId);
    travelRequestPrompts.get(pending.requestId)?.resolve();
    travelRequestPrompts.delete(pending.requestId);
    latestTravelProgress.delete(pending.requestId);
  }

  async function approveTravelRequest(pending: any) {
    const systemId = pending.systemId || "";
    const destination = systemId ? pending.toObjectId : pending.toSystemId;
    const read = () => validateJourney(pending.mapId, systemId, destination, pending.course, pending.player, pending.resume);
    const initial = read();
    if (activeJourneys.has(pending.mapId) || completedRequests.has(pending.requestId)
      || !initial || initial.snapshot !== pending.snapshot) {
      rejectTravelRequest(pending, { reason: "That route changed or is no longer available. Choose a route and try again." });
      return;
    }
    const after = pending.resume?.step ?? 0;
    const shortage = fuelRejection(initial, pending.course, after, pending.player);
    if (shortage) {
      rejectTravelRequest(pending, shortage);
      return;
    }
    activeJourneys.add(pending.mapId);
    completedRequests.add(pending.requestId);
    clearRequest(pending);
    try {
      const stop = nextEncounter(initial.navigation, initial.actual, after);
      const payload = {
        resuming: !!after, stopping: !!stop,
        action: "travel-animation", requestId: pending.requestId, mapId: pending.mapId,
        ...locationPayload(initial.scope, systemId, pending.player), coordinatorId: game.user.id,
        routeId: pending.course.routeId,
        points: travelLeg(initial.navigation, initial.actual, after, stop)
      };
      // Only a player-visible course is broadcast. Everyone else sees the
      // resulting shared location through the normal store refresh.
      const publicCourse = pending.player ? initial.publicQuote : validateJourney(pending.mapId, systemId, destination, pending.course, true, pending.resume)?.publicQuote;
      const publicLeg = publicCourse && publicCourse.path.length === initial.actual.path.length &&
        publicCourse.path.every((cell, i) => hexKey(cell) === hexKey(initial.actual.path[i]));
      if (publicLeg) {
        game.socket.emit(SOCKET_NAME, { ...payload, ...locationPayload(initial.scope, systemId, true),
          points: travelLeg(initial.navigation, publicCourse, after, stop) });
      }
      animateTravelOnOpenMaps(payload);
      deps.onTravelCue?.(payload, "depart");
      await new Promise(resolve => globalThis.setTimeout(resolve, TRAVEL_ANIMATION_MS));
      const current = read();
      if (!current || current.snapshot !== pending.snapshot || !isPrimaryGM()) {
        const staleQuote = current && quoteSignature(initial.publicQuote) !== quoteSignature(current.publicQuote);
        rejectTravelRequest(pending, { reason: staleQuote ? "The travel estimate changed. Review it and try again."
          : "That route is no longer available. Choose a route and try again." });
        return;
      }
      const lateShortage = fuelRejection(current, pending.course, after, pending.player);
      if (lateShortage) {
        rejectTravelRequest(pending, lateShortage);
        return;
      }
      const requestId = pending.resume?.requestId ?? pending.requestId;
      const origin = current.scope.from.id;
      const cell = current.actual.path[stop];
      const saved = stop
        ? await deps.setEncounter(pending.mapId, systemId, {
            ...cell, ...hexCenter(cell, current.navigation.grid), origin, destination, step: stop, requestId,
            course: pending.course, player: pending.player, itinerary: current.itinerary
          })
        : pending.travelScope === "object" ? await setCurrentObject(pending.mapId, systemId, destination)
          : await setCurrentSystem(pending.mapId, destination);
      if (!saved) throw new Error("Could not save the party location");
      await payForLeg(current, pending.course, after, stop);
      deps.onTravelCue?.(payload, stop ? "encounter" : "arrive");
      if (publicLeg) game.socket.emit(SOCKET_NAME, {
        action: "travel-result", mapId: payload.mapId, requestId: payload.requestId,
        systemId, coordinatorId: game.user.id, stopping: !!stop
      });
      if (pending.player) game.socket.emit(SOCKET_NAME, { ...payload, points: undefined, action: "travel-approved" });
      notifyInfo(stop ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${pending.toName}.`);
      await runJourneyEffects(current.navigation, current.actual, {
        mapId: pending.mapId, systemId, requestId, origin, destination
      }, notifyInfo, notifyError, after, stop);
    } catch (error) {
      console.error("Galaxy Map | Travel failed", error);
      rejectTravelRequest(pending, { reason: "Travel could not be completed." });
    } finally {
      activeJourneys.delete(pending.mapId);
    }
  }

  async function payForLeg(validation: NonNullable<ReturnType<typeof validateJourney>>, course: Course, after: number, stop: number) {
    const { scope, actual } = validation;
    const burned = (stop ? fuelToStep(scope.owner, actual, course, stop) : actual.fuel) - fuelToStep(scope.owner, actual, course, after);
    // The party has already moved, so a failed payment must not cancel the trip.
    try { await deps.spendTravelFuel?.(burned); }
    catch (error) {
      console.error("Galaxy Map | Fuel could not be deducted", error);
      notifyError("The party arrived, but the ship's fuel could not be updated. Adjust it in HoloDock.");
    }
  }

  function continueTravel(mapId: string) {
    if (!isPrimaryGM()) return notifyError("The primary GM can continue travel.");
    if (activeJourneys.has(mapId)) return notifyError("The current travel step is still running.");
    const map = normalizeMap(getRawMap(mapId) ?? {});
    const {systemId, encounter} = map.currentLocation;
    if (!encounter) return;
    const course = courseFrom(encounter.course);
    const validation = course && validateJourney(mapId, systemId, encounter.destination, course, encounter.player, encounter);
    if (!validation) return notifyError("The course changed or is blocked. Restore it or set a new party location.");
    return approveTravelRequest({
      mapId, requestId: randomId("travel"), ...locationPayload(validation.scope, systemId, encounter.player),
      course, snapshot: validation.snapshot, player: encounter.player, resume: encounter
    });
  }

  function initiateGMTravel(mapId: string, systemId: string, destination: string, course?: Course) {
    if (!isPrimaryGM()) { notifyError("The primary GM coordinates travel on this map."); return; }
    if (activeJourneys.has(mapId) || [...pendingTravelRequests.values()].some(pending => pending.mapId === mapId)) {
      notifyError("Another journey is already pending on this map.");
      return;
    }
    const scope = getScope(mapId, systemId, destination, false);
    if (!scope) { notifyError("The origin or travel destination is unavailable."); return; }
    const selected = course ?? defaultCourse(scope, false);
    const validation = validateJourney(mapId, systemId, destination, selected, false);
    if (!validation) { notifyError("No available course to that destination."); return; }
    return approveTravelRequest({
      mapId, requestId: randomId("travel"), ...locationPayload(scope, systemId, false),
      course: selected, snapshot: validation.snapshot, player: false
    });
  }

  function rejectTravelRequest(pending: any, { voterName = "", reason = "", gmReason = "" } = {}) {
    clearRequest(pending);
    const message = reason || `${voterName || "A participant"} declined the request.`;
    const payload = { action: "travel-declined", requestId: pending.requestId, mapId: pending.mapId,
      fromName: pending.fromName, toName: pending.toName, voterName, reason: message, coordinatorId: game.user.id };
    if (pending.player !== false) game.socket.emit(SOCKET_NAME, payload);
    notifyInfo(`Travel cancelled: ${gmReason || message}`);
  }

  function handleTravelVote(payload: any) {
    if (!isPrimaryGM() || !payload?.requestId) return;
    const pending = pendingTravelRequests.get(payload.requestId);
    if (!pending || !pending.voterIds.includes(payload.userId)
      || pending.accepted.has(payload.userId) || pending.declined.has(payload.userId)) return;
    if (payload.accepted) pending.accepted.add(payload.userId);
    else pending.declined.add(payload.userId);
    const evaluation = evaluateTravelApproval(pending);
    broadcastTravelProgress(pending);
    if (evaluation.outcome === "approved") approveTravelRequest(pending);
    else if (evaluation.outcome === "declined") rejectTravelRequest(pending, {
      voterName: payload.userName,
      reason: pending.approvalMode === "unanimous" ? `${payload.userName || "A participant"} declined the unanimous request.`
        : "The remaining votes cannot reach a majority."
    });
  }

  function finishRemoteRequest(payload: any) {
    if (remoteLegs.get(payload.mapId) === payload.requestId) remoteLegs.delete(payload.mapId);
    if (payload.requestId) promptedTravelRequests.delete(payload.requestId);
    travelRequestPrompts.get(payload.requestId)?.resolve();
    travelRequestPrompts.delete(payload.requestId);
    latestTravelProgress.delete(payload.requestId);
  }
  function handleTravelApproved(payload: any) {
    if (!isPrimaryGMMessage(payload) || payload.coordinatorId === game.user?.id) return;
    finishRemoteRequest(payload);
    ui.notifications?.info(payload.stopping ? "Encounter! Travel paused." : `Travel approved: ${payload.fromName} to ${payload.toName}.`);
  }
  function handleTravelDeclined(payload: any) {
    if (!isPrimaryGMMessage(payload) || payload.coordinatorId === game.user?.id) return;
    finishRemoteRequest(payload);
    ui.notifications?.warn(`Travel cancelled: ${payload.reason || `${payload.voterName || "A participant"} declined.`}`);
  }

  return {
    isTravelling: (mapId: string) => activeJourneys.has(mapId),
    requestTravelToSystem, requestTravelToObject, initiateGMTravel, continueTravel, promptForTravelRequest, isPrimaryGMMessage,
    handleTravelProgress, trackTravelRequest, handleTravelAnimation, handleTravelResult, handleTravelVote, handleTravelApproved, handleTravelDeclined
  };
}
