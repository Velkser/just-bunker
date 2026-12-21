/** An action the rules don't allow now: the request is refused, the state is unchanged. */
export class GameRuleError extends Error {
  constructor(public readonly code: string) {
    super(code)
    this.name = 'GameRuleError'
  }
}
