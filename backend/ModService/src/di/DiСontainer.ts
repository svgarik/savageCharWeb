import { GraphStore } from '../GraphStore';

class DiContainer {
    private static instance: DiContainer;
    public graphStore: GraphStore;

    private constructor() {
        this.graphStore = new GraphStore();
    }

    static getInstance(): DiContainer {
        if (!DiContainer.instance) {
            DiContainer.instance = new DiContainer();
        }
        return DiContainer.instance;
    }
}

export const diContainer = DiContainer.getInstance();