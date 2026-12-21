export interface AnalyticsQuery { from?: string; to?: string; }
export interface IAnalyticsService {
  getAdminAnalytics(query: AnalyticsQuery): Promise<Record<string, unknown>>;
  getProviderAnalytics(providerId: string, query: AnalyticsQuery): Promise<Record<string, unknown>>;
}
