import { Service } from 'typedi';
import { Graphs } from "./graphs/graphs";

interface GraphEntry {
  graph: Graphs;
  lastAccessed: number;
}

@Service()
export class GraphStore {
    private store = new Map<number, GraphEntry>();
    private readonly TTL_MS = 30 * 60 * 1000; // 30 минут

    constructor() {
        setInterval(() => this.cleanup(), 5 * 60 * 1000);
    }

    private cleanup() {
        const now = Date.now();
        for (const [id, entry] of this.store.entries()) {
            if (now - entry.lastAccessed > this.TTL_MS) {
            this.store.delete(id);
            console.log(`Graph ${id} deleted due to inactivity.`);
            }
        }
    }

    save(id: number, graph: Graphs) {
        this.store.set(id, { graph, lastAccessed: Date.now() });
    }

    get(id: number): Graphs | null {
        const entry = this.store.get(id);
        if (!entry) return null;

        entry.lastAccessed = Date.now();
        return entry.graph;
    }
}