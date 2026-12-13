import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { FrameResult, TableLayout } from "../domain/types";
import type { UpdateController } from "../pwa/update";
import { createTracker, type Tracker } from "../tracking/tracker";
import type { Repository } from "./db";
import { matchReducer } from "./matchReducer";

/** Quadros observados depois de recarregar antes de considerar a mesa conferida. */
export const resyncFrames = 5;

export function useMatch(repository: Repository, updates: UpdateController) {
  const [state, dispatch] = useReducer(matchReducer, undefined);
  const [loaded, setLoaded] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [resyncLeft, setResyncLeft] = useState(0);
  const tracker = useRef<Tracker>(undefined);
  const current = useRef(state);
  current.current = state;

  useEffect(() => {
    let active = true;
    repository
      .load()
      .then((snapshot) => {
        if (!active) return;
        if (snapshot) {
          dispatch({ type: "restore", snapshot });
          if (snapshot.match.status !== "finished") setResyncLeft(resyncFrames);
        }
        setLoaded(true);
      })
      .catch((error) => {
        console.error("Falha ao ler a partida salva", error);
        if (!active) return;
        setStorageFailed(true);
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [repository]);

  useEffect(() => {
    if (!loaded) return;
    const status = state?.match.status;
    updates.setMatchInProgress(status === "running" || status === "paused");
    (state ? repository.save(state) : repository.clear()).catch((error) => {
      console.error("Falha ao salvar a partida", error);
      setStorageFailed(true);
    });
  }, [loaded, state, repository, updates]);

  const processFrame = useCallback((frame: FrameResult) => {
    const snapshot = current.current;
    if (snapshot?.match.status !== "running") return;
    tracker.current ??= createTracker({ matchId: snapshot.match.id, layout: snapshot.layout, registered: snapshot.moves });
    setResyncLeft((left) => Math.max(0, left - 1));
    tracker.current.update(frame).forEach((event) => dispatch({ type: "event", event }));
  }, []);

  const start = useCallback((layout: TableLayout) => {
    tracker.current = undefined;
    setResyncLeft(0);
    dispatch({ type: "start", id: crypto.randomUUID(), at: Date.now(), layout });
  }, []);
  const pause = useCallback(() => dispatch({ type: "pause" }), []);
  const resume = useCallback(() => dispatch({ type: "resume" }), []);
  const finish = useCallback(() => dispatch({ type: "finish", at: Date.now() }), []);
  const discard = useCallback(() => {
    tracker.current = undefined;
    dispatch({ type: "discard" });
  }, []);

  return { loaded, state, storageFailed, resyncing: resyncLeft > 0, processFrame, start, pause, resume, finish, discard };
}
