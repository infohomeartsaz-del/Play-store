interface ApiFootballConfig {
  baseUrl: string;
  apiKey: string;
}

interface ApiMatch {
  fixture: {
    id: number;
    date: string;
    status: {
      short: string;
    };
    venue: {
      name: string;
    };
  };
  league: {
    name: string;
    season: number;
    round: string;
  };
  teams: {
    home: {
      id: number;
      name: string;
    };
    away: {
      id: number;
      name: string;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
}

interface ApiResponse {
  response: ApiMatch[];
}

class FootballApiService {
  private config: ApiFootballConfig;

  constructor() {
    this.config = {
      baseUrl: "https://api-football-v1.p.rapidapi.com/v3",
      apiKey: process.env.RAPIDAPI_KEY || process.env.API_FOOTBALL_KEY || "default_key"
    };
  }

  private async makeRequest(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        headers: {
          "X-RapidAPI-Key": this.config.apiKey,
          "X-RapidAPI-Host": "api-football-v1.p.rapidapi.com",
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Football API request failed:", error);
      throw error;
    }
  }

  async getTodaysMatches(): Promise<ApiMatch[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const data: ApiResponse = await this.makeRequest(`/fixtures?date=${today}`);
      return data.response || [];
    } catch (error) {
      console.error("Error fetching today's matches:", error);
      return [];
    }
  }

  async getLiveMatches(): Promise<ApiMatch[]> {
    try {
      const data: ApiResponse = await this.makeRequest("/fixtures?live=all");
      return data.response || [];
    } catch (error) {
      console.error("Error fetching live matches:", error);
      return [];
    }
  }

  async getMatchesByLeague(leagueId: number, season: number): Promise<ApiMatch[]> {
    try {
      const data: ApiResponse = await this.makeRequest(`/fixtures?league=${leagueId}&season=${season}`);
      return data.response || [];
    } catch (error) {
      console.error("Error fetching league matches:", error);
      return [];
    }
  }

  async getUpcomingMatches(days = 7): Promise<ApiMatch[]> {
    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + days);
      
      const from = startDate.toISOString().split('T')[0];
      const to = endDate.toISOString().split('T')[0];
      
      const data: ApiResponse = await this.makeRequest(`/fixtures?from=${from}&to=${to}`);
      return data.response || [];
    } catch (error) {
      console.error("Error fetching upcoming matches:", error);
      return [];
    }
  }

  async getMatchById(fixtureId: number): Promise<ApiMatch | null> {
    try {
      const data: ApiResponse = await this.makeRequest(`/fixtures?id=${fixtureId}`);
      return data.response?.[0] || null;
    } catch (error) {
      console.error("Error fetching match by ID:", error);
      return null;
    }
  }

  // Convert API match to our database format
  transformApiMatch(apiMatch: ApiMatch): {
    apiMatchId: string;
    homeTeam: string;
    awayTeam: string;
    homeScore: number | null;
    awayScore: number | null;
    league: string;
    matchDate: Date;
    status: string;
    stadium: string | null;
    season: string;
    round: string | null;
  } {
    return {
      apiMatchId: apiMatch.fixture.id.toString(),
      homeTeam: apiMatch.teams.home.name,
      awayTeam: apiMatch.teams.away.name,
      homeScore: apiMatch.goals.home,
      awayScore: apiMatch.goals.away,
      league: apiMatch.league.name,
      matchDate: new Date(apiMatch.fixture.date),
      status: this.mapApiStatus(apiMatch.fixture.status.short),
      stadium: apiMatch.fixture.venue?.name || null,
      season: apiMatch.league.season.toString(),
      round: apiMatch.league.round,
    };
  }

  private mapApiStatus(apiStatus: string): string {
    switch (apiStatus) {
      case "NS": // Not Started
      case "TBD": // To Be Defined
        return "scheduled";
      case "1H": // First Half
      case "HT": // Half Time
      case "2H": // Second Half
      case "ET": // Extra Time
      case "BT": // Break Time
      case "P": // Penalty In Progress
        return "live";
      case "FT": // Full Time
      case "AET": // After Extra Time
      case "PEN": // Penalty Shootouts
        return "finished";
      case "SUSP": // Suspended
      case "INT": // Interrupted
      case "PST": // Postponed
      case "CANC": // Cancelled
      case "ABD": // Abandoned
      case "AWD": // Technical Loss
      case "WO": // WalkOver
        return "cancelled";
      default:
        return "scheduled";
    }
  }

  // Get major European leagues for premium predictions
  getMajorLeagues(): Array<{ id: number; name: string; season: number }> {
    const currentYear = new Date().getFullYear();
    const season = new Date().getMonth() >= 7 ? currentYear : currentYear - 1; // Football season starts in August
    
    return [
      { id: 39, name: "Premier League", season }, // England
      { id: 140, name: "La Liga", season }, // Spain
      { id: 78, name: "Bundesliga", season }, // Germany
      { id: 135, name: "Serie A", season }, // Italy
      { id: 61, name: "Ligue 1", season }, // France
      { id: 2, name: "Champions League", season }, // UEFA Champions League
    ];
  }
}

export const footballApiService = new FootballApiService();
