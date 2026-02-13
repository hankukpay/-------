export type WeightedRoundRobinSelectorParam = {
  name: string;
  weight: number;
  currentWeight: number;
  ratioGroup: string;
};

export type WeightedRoundRobinSelectorParams =
  | WeightedRoundRobinSelectorParam[]
  | undefined;

export class WeightedRoundRobinSelector {
  constructor(private readonly params: WeightedRoundRobinSelectorParams) {}

  select() {
    if (!this.params) {
      return undefined;
    }

    for (const param of this.params) {
      param.currentWeight += param.weight;
    }

    const total = this.params.reduce(
      (acc, param) => acc + param.currentWeight,
      0,
    );
    const maxCurrentWeight = Math.max(
      ...this.params.map((param) => param.currentWeight),
    );
    const selected = this.params.find(
      (param) => param.currentWeight === maxCurrentWeight,
    );
    if (!selected) {
      return undefined;
    }

    selected.currentWeight -= total;
    return selected.name;
  }

  getCurrentWeights() {
    return this.params?.map((param) => ({
      name: param.name,
      currentWeight: param.currentWeight,
      ratioGroup: param.ratioGroup,
    }));
  }
}

export interface TmSelectorManager {
  getSelector: (serviceName: string) => WeightedRoundRobinSelector | undefined;
  getAllSelectors: () => Map<string, WeightedRoundRobinSelector>;
}
