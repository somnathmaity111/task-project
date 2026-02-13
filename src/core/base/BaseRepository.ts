export abstract class BaseRepository<TModel, TDelegate = unknown> {
  constructor(protected readonly delegate: TDelegate) {}

  protected getDelegate(): TDelegate {
    return this.delegate;
  }
}
