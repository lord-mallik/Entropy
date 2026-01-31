export interface EntropyItem {
    id: string;
    text: string;
    decay: number; // 0.0 (fresh) to 1.0 (destroyed)
    x?: number;
    y?: number;
}
