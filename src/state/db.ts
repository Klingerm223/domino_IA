import { openDB, type DBSchema } from "idb";
import type { MoveEvent, TableLayout, UncertainEvent } from "../domain/types";
import type { Match, Snapshot } from "./matchReducer";

/** Só metadados e eventos estruturados: nenhuma imagem é gravada. */
interface Schema extends DBSchema {
  matches: { key: string; value: Match & { layout: TableLayout } };
  moves: { key: string; value: MoveEvent };
  uncertain: { key: string; value: UncertainEvent };
}

export interface Repository {
  load(): Promise<Snapshot | undefined>;
  /** Substitui a partida guardada; o histórico de várias partidas é da Fase 2. */
  save(snapshot: Snapshot): Promise<void>;
  clear(): Promise<void>;
}

const stores = ["matches", "moves", "uncertain"] as const;

export function createRepository(name = "domino"): Repository {
  const open = () =>
    openDB<Schema>(name, 1, {
      upgrade(db, oldVersion) {
        // Cada versão nova acrescenta o seu próprio passo de migração.
        if (oldVersion < 1) stores.forEach((store) => db.createObjectStore(store, { keyPath: "id" }));
      },
    });
  let connection: ReturnType<typeof open> | undefined;
  const db = () => (connection ??= open());

  const write = async (snapshot?: Snapshot) => {
    const tx = (await db()).transaction(stores, "readwrite");
    const requests: Promise<unknown>[] = stores.map((store) => tx.objectStore(store).clear());
    if (snapshot) {
      requests.push(tx.objectStore("matches").put({ ...snapshot.match, layout: snapshot.layout }));
      snapshot.moves.forEach((move) => requests.push(tx.objectStore("moves").put(move)));
      snapshot.uncertain.forEach((event) => requests.push(tx.objectStore("uncertain").put(event)));
    }
    await Promise.all([...requests, tx.done]);
  };

  return {
    async load() {
      const connected = await db();
      const [stored] = await connected.getAll("matches");
      if (!stored) return undefined;
      const { layout, ...match } = stored;
      const moves = (await connected.getAll("moves")).sort((a, b) => a.sequence - b.sequence);
      const uncertain = (await connected.getAll("uncertain")).sort((a, b) => a.at - b.at);
      return { match, layout, moves, uncertain };
    },
    save: write,
    clear: () => write(),
  };
}
