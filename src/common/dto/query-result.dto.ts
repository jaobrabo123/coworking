export abstract class QueryResultDto<T> {
    abstract data: T[];
    nextCursor: string | null;
    hasNextPage: boolean;
    totalCount?: number;
}
