export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      accuracy_metrics: {
        Row: {
          accuracy_rate: number
          avg_brier_score: number | null
          avg_predicted_probability: number | null
          confidence_interval: number | null
          correct_predictions: number
          created_at: string
          id: string
          last_calculated_at: string
          metric_key: string | null
          metric_type: string
          total_predictions: number
          updated_at: string
        }
        Insert: {
          accuracy_rate?: number
          avg_brier_score?: number | null
          avg_predicted_probability?: number | null
          confidence_interval?: number | null
          correct_predictions?: number
          created_at?: string
          id?: string
          last_calculated_at?: string
          metric_key?: string | null
          metric_type: string
          total_predictions?: number
          updated_at?: string
        }
        Update: {
          accuracy_rate?: number
          avg_brier_score?: number | null
          avg_predicted_probability?: number | null
          confidence_interval?: number | null
          correct_predictions?: number
          created_at?: string
          id?: string
          last_calculated_at?: string
          metric_key?: string | null
          metric_type?: string
          total_predictions?: number
          updated_at?: string
        }
        Relationships: []
      }
      agent_runs: {
        Row: {
          agent_id: string
          confidence: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          id: string
          match_id: string | null
          output_json: Json
          success: boolean
        }
        Insert: {
          agent_id: string
          confidence?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          match_id?: string | null
          output_json?: Json
          success?: boolean
        }
        Update: {
          agent_id?: string
          confidence?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          match_id?: string | null
          output_json?: Json
          success?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_analysis: {
        Row: {
          agent_type: string
          confidence_level: string | null
          created_at: string
          estimated_probability: number
          id: string
          match_id: string
          raw_payload: Json | null
          reasoning: string | null
          recommended_market: string | null
          risk_level: string | null
        }
        Insert: {
          agent_type: string
          confidence_level?: string | null
          created_at?: string
          estimated_probability: number
          id?: string
          match_id: string
          raw_payload?: Json | null
          reasoning?: string | null
          recommended_market?: string | null
          risk_level?: string | null
        }
        Update: {
          agent_type?: string
          confidence_level?: string | null
          created_at?: string
          estimated_probability?: number
          id?: string
          match_id?: string
          raw_payload?: Json | null
          reasoning?: string | null
          recommended_market?: string | null
          risk_level?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_analysis_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      badges: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          requirement_type: string
          requirement_value: number
        }
        Insert: {
          created_at?: string
          description: string
          icon: string
          id?: string
          name: string
          requirement_type: string
          requirement_value: number
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          requirement_type?: string
          requirement_value?: number
        }
        Relationships: []
      }
      battles: {
        Row: {
          accepted_at: string | null
          challenger_id: string
          challenger_prediction: string
          completed_at: string | null
          created_at: string
          id: string
          match_id: string | null
          opponent_id: string | null
          opponent_prediction: string | null
          stake_amount: number
          status: string
          winner_id: string | null
        }
        Insert: {
          accepted_at?: string | null
          challenger_id: string
          challenger_prediction: string
          completed_at?: string | null
          created_at?: string
          id?: string
          match_id?: string | null
          opponent_id?: string | null
          opponent_prediction?: string | null
          stake_amount?: number
          status?: string
          winner_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          challenger_id?: string
          challenger_prediction?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          match_id?: string | null
          opponent_id?: string | null
          opponent_prediction?: string | null
          stake_amount?: number
          status?: string
          winner_id?: string | null
        }
        Relationships: []
      }
      betting_heat_map: {
        Row: {
          avg_odds: number | null
          bet_count: number | null
          consensus_percentage: number | null
          created_at: string
          id: string
          last_calculated_at: string | null
          market_name: string
          market_type: string
          match_id: string
          total_stake: number | null
          trend: string | null
          updated_at: string
        }
        Insert: {
          avg_odds?: number | null
          bet_count?: number | null
          consensus_percentage?: number | null
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          market_name: string
          market_type: string
          match_id: string
          total_stake?: number | null
          trend?: string | null
          updated_at?: string
        }
        Update: {
          avg_odds?: number | null
          bet_count?: number | null
          consensus_percentage?: number | null
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          market_name?: string
          market_type?: string
          match_id?: string
          total_stake?: number | null
          trend?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "betting_heat_map_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmaker_odds: {
        Row: {
          bookmaker_logo: string | null
          bookmaker_name: string
          created_at: string
          id: string
          odds: number
          prediction_id: string
          updated_at: string
          url: string | null
        }
        Insert: {
          bookmaker_logo?: string | null
          bookmaker_name: string
          created_at?: string
          id?: string
          odds: number
          prediction_id: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          bookmaker_logo?: string | null
          bookmaker_name?: string
          created_at?: string
          id?: string
          odds?: number
          prediction_id?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookmaker_odds_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "match_chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          comments_count: number | null
          confidence: string
          created_at: string
          id: string
          likes_count: number | null
          match_id: string | null
          prediction: string
          reasoning: string | null
          updated_at: string
          user_id: string
          validated_at: string | null
          validation_status: string | null
        }
        Insert: {
          comments_count?: number | null
          confidence: string
          created_at?: string
          id?: string
          likes_count?: number | null
          match_id?: string | null
          prediction: string
          reasoning?: string | null
          updated_at?: string
          user_id: string
          validated_at?: string | null
          validation_status?: string | null
        }
        Update: {
          comments_count?: number | null
          confidence?: string
          created_at?: string
          id?: string
          likes_count?: number | null
          match_id?: string | null
          prediction?: string
          reasoning?: string | null
          updated_at?: string
          user_id?: string
          validated_at?: string | null
          validation_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      community_sentiment: {
        Row: {
          created_at: string
          id: string
          last_calculated_at: string | null
          market_name: string
          market_type: string
          match_id: string
          momentum: string | null
          neutral_votes: number | null
          optimistic_votes: number | null
          pessimistic_votes: number | null
          sentiment_score: number | null
          total_votes: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          market_name: string
          market_type: string
          match_id: string
          momentum?: string | null
          neutral_votes?: number | null
          optimistic_votes?: number | null
          pessimistic_votes?: number | null
          sentiment_score?: number | null
          total_votes?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_calculated_at?: string | null
          market_name?: string
          market_type?: string
          match_id?: string
          momentum?: string | null
          neutral_votes?: number | null
          optimistic_votes?: number | null
          pessimistic_votes?: number | null
          sentiment_score?: number | null
          total_votes?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_sentiment_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string | null
          id: string
          last_message_at: string | null
          user_a: string
          user_b: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          user_a: string
          user_b: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          user_a?: string
          user_b?: string
        }
        Relationships: []
      }
      countries: {
        Row: {
          code: string
          continent: string
          created_at: string
          flag_emoji: string
          id: string
          name: string
        }
        Insert: {
          code: string
          continent: string
          created_at?: string
          flag_emoji: string
          id?: string
          name: string
        }
        Update: {
          code?: string
          continent?: string
          created_at?: string
          flag_emoji?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      daily_picks: {
        Row: {
          adjusted_probability: number
          alternative_prediction_id: string | null
          alternative_reasoning: string | null
          created_at: string
          decision: string | null
          expected_value: number | null
          id: string
          market_odds: number | null
          match_id: string
          no_pick_reason: string | null
          pick_date: string
          prediction_id: string
          quality_score: number | null
          reasoning: string | null
          score: number
          updated_at: string
          was_correct: boolean | null
          was_resolved: boolean | null
        }
        Insert: {
          adjusted_probability: number
          alternative_prediction_id?: string | null
          alternative_reasoning?: string | null
          created_at?: string
          decision?: string | null
          expected_value?: number | null
          id?: string
          market_odds?: number | null
          match_id: string
          no_pick_reason?: string | null
          pick_date: string
          prediction_id: string
          quality_score?: number | null
          reasoning?: string | null
          score?: number
          updated_at?: string
          was_correct?: boolean | null
          was_resolved?: boolean | null
        }
        Update: {
          adjusted_probability?: number
          alternative_prediction_id?: string | null
          alternative_reasoning?: string | null
          created_at?: string
          decision?: string | null
          expected_value?: number | null
          id?: string
          market_odds?: number | null
          match_id?: string
          no_pick_reason?: string | null
          pick_date?: string
          prediction_id?: string
          quality_score?: number | null
          reasoning?: string | null
          score?: number
          updated_at?: string
          was_correct?: boolean | null
          was_resolved?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_picks_alternative_prediction_id_fkey"
            columns: ["alternative_prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_picks_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_picks_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          league_name: string | null
          match_id: string | null
          team_name: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          league_name?: string | null
          match_id?: string | null
          team_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          league_name?: string | null
          match_id?: string | null
          team_name?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      geocoding_cache: {
        Row: {
          attempts: number
          created_at: string
          found: boolean
          hits: number
          last_error: string | null
          last_used_at: string
          latitude: number | null
          longitude: number | null
          next_retry_at: string | null
          query_key: string
          query_name: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          found?: boolean
          hits?: number
          last_error?: string | null
          last_used_at?: string
          latitude?: number | null
          longitude?: number | null
          next_retry_at?: string | null
          query_key: string
          query_name: string
        }
        Update: {
          attempts?: number
          created_at?: string
          found?: boolean
          hits?: number
          last_error?: string | null
          last_used_at?: string
          latitude?: number | null
          longitude?: number | null
          next_retry_at?: string | null
          query_key?: string
          query_name?: string
        }
        Relationships: []
      }
      geocoding_cache_audit: {
        Row: {
          action: string
          id: number
          new_data: Json | null
          occurred_at: string
          old_data: Json | null
          performed_by_role: string
          performed_by_uid: string | null
          row_pk: Json | null
        }
        Insert: {
          action: string
          id?: number
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          performed_by_role: string
          performed_by_uid?: string | null
          row_pk?: Json | null
        }
        Update: {
          action?: string
          id?: number
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          performed_by_role?: string
          performed_by_uid?: string | null
          row_pk?: Json | null
        }
        Relationships: []
      }
      leagues: {
        Row: {
          country_id: string
          created_at: string
          id: string
          is_popular: boolean
          logo_url: string | null
          name: string
          tier: number
        }
        Insert: {
          country_id: string
          created_at?: string
          id?: string
          is_popular?: boolean
          logo_url?: string | null
          name: string
          tier?: number
        }
        Update: {
          country_id?: string
          created_at?: string
          id?: string
          is_popular?: boolean
          logo_url?: string | null
          name?: string
          tier?: number
        }
        Relationships: [
          {
            foreignKeyName: "leagues_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      market_drift_log: {
        Row: {
          accuracy_after: number
          accuracy_before: number
          action_taken: string
          detected_at: string
          drift_pct: number
          id: string
          market_key: string
          sample_size: number
        }
        Insert: {
          accuracy_after: number
          accuracy_before: number
          action_taken: string
          detected_at?: string
          drift_pct: number
          id?: string
          market_key: string
          sample_size: number
        }
        Update: {
          accuracy_after?: number
          accuracy_before?: number
          action_taken?: string
          detected_at?: string
          drift_pct?: number
          id?: string
          market_key?: string
          sample_size?: number
        }
        Relationships: []
      }
      match_chat_messages: {
        Row: {
          created_at: string
          id: string
          match_id: string
          message: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          match_id: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          match_id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_chat_messages_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_statistics: {
        Row: {
          away_goals_conceded_avg: number | null
          away_goals_scored_avg: number | null
          away_injuries: string[] | null
          away_recent_form: string | null
          away_suspensions: string[] | null
          away_wins: number | null
          created_at: string
          draws: number | null
          home_goals_conceded_avg: number | null
          home_goals_scored_avg: number | null
          home_injuries: string[] | null
          home_recent_form: string | null
          home_suspensions: string[] | null
          home_wins: number | null
          id: string
          match_id: string
          updated_at: string
        }
        Insert: {
          away_goals_conceded_avg?: number | null
          away_goals_scored_avg?: number | null
          away_injuries?: string[] | null
          away_recent_form?: string | null
          away_suspensions?: string[] | null
          away_wins?: number | null
          created_at?: string
          draws?: number | null
          home_goals_conceded_avg?: number | null
          home_goals_scored_avg?: number | null
          home_injuries?: string[] | null
          home_recent_form?: string | null
          home_suspensions?: string[] | null
          home_wins?: number | null
          id?: string
          match_id: string
          updated_at?: string
        }
        Update: {
          away_goals_conceded_avg?: number | null
          away_goals_scored_avg?: number | null
          away_injuries?: string[] | null
          away_recent_form?: string | null
          away_suspensions?: string[] | null
          away_wins?: number | null
          created_at?: string
          draws?: number | null
          home_goals_conceded_avg?: number | null
          home_goals_scored_avg?: number | null
          home_injuries?: string[] | null
          home_recent_form?: string | null
          home_suspensions?: string[] | null
          home_wins?: number | null
          id?: string
          match_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_statistics_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team: string
          away_team_logo: string | null
          cards_away: Json | null
          cards_home: Json | null
          corners_away: number | null
          corners_home: number | null
          created_at: string | null
          elapsed: number | null
          fixture_id: number | null
          fouls_away: number | null
          fouls_home: number | null
          goals_away: Json | null
          goals_home: Json | null
          home_score: number | null
          home_team: string
          home_team_logo: string | null
          id: string
          league: string
          league_id: string | null
          league_logo: string | null
          match_date: string
          offsides_away: number | null
          offsides_home: number | null
          period: string | null
          possession_away: number | null
          possession_home: number | null
          red_cards_away: number | null
          red_cards_home: number | null
          shots_away: number | null
          shots_home: number | null
          shots_on_target_away: number | null
          shots_on_target_home: number | null
          status: string
          updated_at: string | null
          venue: string | null
          yellow_cards_away: number | null
          yellow_cards_home: number | null
        }
        Insert: {
          away_score?: number | null
          away_team: string
          away_team_logo?: string | null
          cards_away?: Json | null
          cards_home?: Json | null
          corners_away?: number | null
          corners_home?: number | null
          created_at?: string | null
          elapsed?: number | null
          fixture_id?: number | null
          fouls_away?: number | null
          fouls_home?: number | null
          goals_away?: Json | null
          goals_home?: Json | null
          home_score?: number | null
          home_team: string
          home_team_logo?: string | null
          id?: string
          league: string
          league_id?: string | null
          league_logo?: string | null
          match_date: string
          offsides_away?: number | null
          offsides_home?: number | null
          period?: string | null
          possession_away?: number | null
          possession_home?: number | null
          red_cards_away?: number | null
          red_cards_home?: number | null
          shots_away?: number | null
          shots_home?: number | null
          shots_on_target_away?: number | null
          shots_on_target_home?: number | null
          status?: string
          updated_at?: string | null
          venue?: string | null
          yellow_cards_away?: number | null
          yellow_cards_home?: number | null
        }
        Update: {
          away_score?: number | null
          away_team?: string
          away_team_logo?: string | null
          cards_away?: Json | null
          cards_home?: Json | null
          corners_away?: number | null
          corners_home?: number | null
          created_at?: string | null
          elapsed?: number | null
          fixture_id?: number | null
          fouls_away?: number | null
          fouls_home?: number | null
          goals_away?: Json | null
          goals_home?: Json | null
          home_score?: number | null
          home_team?: string
          home_team_logo?: string | null
          id?: string
          league?: string
          league_id?: string | null
          league_logo?: string | null
          match_date?: string
          offsides_away?: number | null
          offsides_home?: number | null
          period?: string | null
          possession_away?: number | null
          possession_home?: number | null
          red_cards_away?: number | null
          red_cards_home?: number | null
          shots_away?: number | null
          shots_home?: number | null
          shots_on_target_away?: number | null
          shots_on_target_home?: number | null
          status?: string
          updated_at?: string | null
          venue?: string | null
          yellow_cards_away?: number | null
          yellow_cards_home?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          category: string | null
          created_at: string | null
          external_id: string | null
          fetched_at: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          priority: string | null
          published_at: string | null
          source: string | null
          source_url: string | null
          summary: string | null
          title: string
          views: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          external_id?: string | null
          fetched_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          priority?: string | null
          published_at?: string | null
          source?: string | null
          source_url?: string | null
          summary?: string | null
          title: string
          views?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          external_id?: string | null
          fetched_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          priority?: string | null
          published_at?: string | null
          source?: string | null
          source_url?: string | null
          summary?: string | null
          title?: string
          views?: number | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          bet_results: boolean
          created_at: string
          id: string
          match_starting: boolean
          probability_change: boolean
          system_updates: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          bet_results?: boolean
          created_at?: string
          id?: string
          match_starting?: boolean
          probability_change?: boolean
          system_updates?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          bet_results?: boolean
          created_at?: string
          id?: string
          match_starting?: boolean
          probability_change?: boolean
          system_updates?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      odds_history: {
        Row: {
          id: string
          odds: number
          prediction_id: string
          probability: number
          recorded_at: string
        }
        Insert: {
          id?: string
          odds: number
          prediction_id: string
          probability: number
          recorded_at?: string
        }
        Update: {
          id?: string
          odds?: number
          prediction_id?: string
          probability?: number
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "odds_history_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      package_purchases: {
        Row: {
          amount_paid: number
          created_at: string
          expires_at: string | null
          id: string
          package_id: string
          status: string
          stripe_payment_intent_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_paid: number
          created_at?: string
          expires_at?: string | null
          id?: string
          package_id: string
          status?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          package_id?: string
          status?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_purchases_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "tip_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_keys: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_active: boolean
          key_code: string
          updated_at: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean
          key_code: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean
          key_code?: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          comment: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          comment: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_ensemble: {
        Row: {
          agent_outputs: Json
          ci_lower: number | null
          ci_upper: number | null
          consensus_confidence: string | null
          created_at: string
          final_probability: number
          id: string
          market_name: string
          match_id: string
          prediction_id: string | null
          sentinel_score: number | null
          weights: Json
        }
        Insert: {
          agent_outputs?: Json
          ci_lower?: number | null
          ci_upper?: number | null
          consensus_confidence?: string | null
          created_at?: string
          final_probability: number
          id?: string
          market_name: string
          match_id: string
          prediction_id?: string | null
          sentinel_score?: number | null
          weights?: Json
        }
        Update: {
          agent_outputs?: Json
          ci_lower?: number | null
          ci_upper?: number | null
          consensus_confidence?: string | null
          created_at?: string
          final_probability?: number
          id?: string
          market_name?: string
          match_id?: string
          prediction_id?: string | null
          sentinel_score?: number | null
          weights?: Json
        }
        Relationships: [
          {
            foreignKeyName: "prediction_ensemble_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_ensemble_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_results: {
        Row: {
          actual_result: boolean
          brier_score: number | null
          calculated_at: string
          closing_line_value: number | null
          closing_odd: number | null
          created_at: string
          id: string
          market_name: string
          match_id: string
          predicted_probability: number
          prediction_id: string
          roi: number | null
          was_accurate: boolean
        }
        Insert: {
          actual_result: boolean
          brier_score?: number | null
          calculated_at?: string
          closing_line_value?: number | null
          closing_odd?: number | null
          created_at?: string
          id?: string
          market_name: string
          match_id: string
          predicted_probability: number
          prediction_id: string
          roi?: number | null
          was_accurate: boolean
        }
        Update: {
          actual_result?: boolean
          brier_score?: number | null
          calculated_at?: string
          closing_line_value?: number | null
          closing_odd?: number | null
          created_at?: string
          id?: string
          market_name?: string
          match_id?: string
          predicted_probability?: number
          prediction_id?: string
          roi?: number | null
          was_accurate?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "prediction_results_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prediction_results_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: true
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          analysis_layers: Json | null
          category: string | null
          confidence_level: string
          consensus_score: number | null
          created_at: string | null
          decision: string | null
          edge_percentage: number | null
          expected_value: number | null
          id: string
          implied_probability: number | null
          is_filtered_out: boolean | null
          is_pick_of_day: boolean | null
          is_premium: boolean | null
          is_value_bet: boolean | null
          justification: string
          market_name: string
          market_odds: number | null
          market_type: string
          match_id: string
          odds: number | null
          performance_score: number | null
          probability: number
          probability_stability: number | null
          profit_loss: number | null
          quality_score: number | null
          result: string | null
          risk_level: string | null
          updated_at: string | null
          value_type: string | null
        }
        Insert: {
          analysis_layers?: Json | null
          category?: string | null
          confidence_level: string
          consensus_score?: number | null
          created_at?: string | null
          decision?: string | null
          edge_percentage?: number | null
          expected_value?: number | null
          id?: string
          implied_probability?: number | null
          is_filtered_out?: boolean | null
          is_pick_of_day?: boolean | null
          is_premium?: boolean | null
          is_value_bet?: boolean | null
          justification: string
          market_name: string
          market_odds?: number | null
          market_type: string
          match_id: string
          odds?: number | null
          performance_score?: number | null
          probability: number
          probability_stability?: number | null
          profit_loss?: number | null
          quality_score?: number | null
          result?: string | null
          risk_level?: string | null
          updated_at?: string | null
          value_type?: string | null
        }
        Update: {
          analysis_layers?: Json | null
          category?: string | null
          confidence_level?: string
          consensus_score?: number | null
          created_at?: string | null
          decision?: string | null
          edge_percentage?: number | null
          expected_value?: number | null
          id?: string
          implied_probability?: number | null
          is_filtered_out?: boolean | null
          is_pick_of_day?: boolean | null
          is_premium?: boolean | null
          is_value_bet?: boolean | null
          justification?: string
          market_name?: string
          market_odds?: number | null
          market_type?: string
          match_id?: string
          odds?: number | null
          performance_score?: number | null
          probability?: number
          probability_stability?: number | null
          profit_loss?: number | null
          quality_score?: number | null
          result?: string | null
          risk_level?: string | null
          updated_at?: string | null
          value_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          birth_date: string | null
          created_at: string | null
          email: string
          favorite_team: string | null
          full_name: string | null
          id: string
          is_verified: boolean
          location: string | null
          phone: string | null
          selected_mascot: string | null
          show_email: boolean | null
          show_real_name: boolean | null
          show_stats: boolean | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          birth_date?: string | null
          created_at?: string | null
          email: string
          favorite_team?: string | null
          full_name?: string | null
          id: string
          is_verified?: boolean
          location?: string | null
          phone?: string | null
          selected_mascot?: string | null
          show_email?: boolean | null
          show_real_name?: boolean | null
          show_stats?: boolean | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          birth_date?: string | null
          created_at?: string | null
          email?: string
          favorite_team?: string | null
          full_name?: string | null
          id?: string
          is_verified?: boolean
          location?: string | null
          phone?: string | null
          selected_mascot?: string | null
          show_email?: boolean | null
          show_real_name?: boolean | null
          show_stats?: boolean | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      push_notification_log: {
        Row: {
          body: string
          created_at: string
          data: Json | null
          error: string | null
          id: string
          platform: string
          provider_response: Json | null
          sent_at: string | null
          status: string
          title: string
          token: string
          user_id: string | null
        }
        Insert: {
          body: string
          created_at?: string
          data?: Json | null
          error?: string | null
          id?: string
          platform: string
          provider_response?: Json | null
          sent_at?: string | null
          status?: string
          title: string
          token: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          data?: Json | null
          error?: string | null
          id?: string
          platform?: string
          provider_response?: Json | null
          sent_at?: string | null
          status?: string
          title?: string
          token?: string
          user_id?: string | null
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          device_info: Json | null
          id: string
          is_active: boolean
          last_used_at: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_info?: Json | null
          id?: string
          is_active?: boolean
          last_used_at?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_info?: Json | null
          id?: string
          is_active?: boolean
          last_used_at?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          uses: number
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          uses?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          uses?: number
        }
        Relationships: []
      }
      referral_uses: {
        Row: {
          bonus_amount: number
          created_at: string
          id: string
          referral_code: string
          referred_id: string
          referrer_id: string
        }
        Insert: {
          bonus_amount?: number
          created_at?: string
          id?: string
          referral_code: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          bonus_amount?: number
          created_at?: string
          id?: string
          referral_code?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      team_elo_ratings: {
        Row: {
          avg_goals_conceded: number | null
          avg_goals_scored: number | null
          elo_rating: number
          form_last5: Json | null
          last_updated: string
          matches_played: number | null
          team_name: string
        }
        Insert: {
          avg_goals_conceded?: number | null
          avg_goals_scored?: number | null
          elo_rating?: number
          form_last5?: Json | null
          last_updated?: string
          matches_played?: number | null
          team_name: string
        }
        Update: {
          avg_goals_conceded?: number | null
          avg_goals_scored?: number | null
          elo_rating?: number
          form_last5?: Json | null
          last_updated?: string
          matches_played?: number | null
          team_name?: string
        }
        Relationships: []
      }
      telegram_broadcasts: {
        Row: {
          chat_id: string | null
          dedup_key: string
          id: string
          kind: string
          message_id: number | null
          payload: Json | null
          sent_at: string
        }
        Insert: {
          chat_id?: string | null
          dedup_key: string
          id?: string
          kind: string
          message_id?: number | null
          payload?: Json | null
          sent_at?: string
        }
        Update: {
          chat_id?: string | null
          dedup_key?: string
          id?: string
          kind?: string
          message_id?: number | null
          payload?: Json | null
          sent_at?: string
        }
        Relationships: []
      }
      telegram_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          last_run_at: string | null
          name: string
          next_run_at: string | null
          schedule_cron: string | null
          segment: Json | null
          status: string
          template: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          last_run_at?: string | null
          name: string
          next_run_at?: string | null
          schedule_cron?: string | null
          segment?: Json | null
          status?: string
          template: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          last_run_at?: string | null
          name?: string
          next_run_at?: string | null
          schedule_cron?: string | null
          segment?: Json | null
          status?: string
          template?: Json
          updated_at?: string
        }
        Relationships: []
      }
      telegram_channels: {
        Row: {
          chat_id: string
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          is_default: boolean
          kind: string
          language: string
          tier_required: string
          updated_at: string
          username: string | null
        }
        Insert: {
          chat_id: string
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          kind: string
          language?: string
          tier_required?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          chat_id?: string
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          kind?: string
          language?: string
          tier_required?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      telegram_conversion_events: {
        Row: {
          app_user_id: string | null
          campaign: string | null
          created_at: string
          event: string
          id: string
          metadata: Json | null
          telegram_user_id: string | null
          value: number | null
        }
        Insert: {
          app_user_id?: string | null
          campaign?: string | null
          created_at?: string
          event: string
          id?: string
          metadata?: Json | null
          telegram_user_id?: string | null
          value?: number | null
        }
        Update: {
          app_user_id?: string | null
          campaign?: string | null
          created_at?: string
          event?: string
          id?: string
          metadata?: Json | null
          telegram_user_id?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_conversion_events_telegram_user_id_fkey"
            columns: ["telegram_user_id"]
            isOneToOne: false
            referencedRelation: "telegram_users"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_cron_runs: {
        Row: {
          duration_ms: number | null
          error_count: number
          error_message: string | null
          finished_at: string | null
          id: string
          mode: string
          result: Json | null
          sent_count: number
          skip_reason: string | null
          skipped: boolean
          started_at: string
          success: boolean
          trigger: string | null
        }
        Insert: {
          duration_ms?: number | null
          error_count?: number
          error_message?: string | null
          finished_at?: string | null
          id?: string
          mode: string
          result?: Json | null
          sent_count?: number
          skip_reason?: string | null
          skipped?: boolean
          started_at?: string
          success?: boolean
          trigger?: string | null
        }
        Update: {
          duration_ms?: number | null
          error_count?: number
          error_message?: string | null
          finished_at?: string | null
          id?: string
          mode?: string
          result?: Json | null
          sent_count?: number
          skip_reason?: string | null
          skipped?: boolean
          started_at?: string
          success?: boolean
          trigger?: string | null
        }
        Relationships: []
      }
      telegram_daily_cards: {
        Row: {
          caption: string | null
          card_date: string
          created_at: string
          error_message: string | null
          id: string
          image_prompt: string | null
          image_url: string | null
          sent_at: string | null
          slot_hour: number
          status: string
          telegram_chat_id: string | null
          telegram_message_id: number | null
          theme: string
        }
        Insert: {
          caption?: string | null
          card_date: string
          created_at?: string
          error_message?: string | null
          id?: string
          image_prompt?: string | null
          image_url?: string | null
          sent_at?: string | null
          slot_hour: number
          status?: string
          telegram_chat_id?: string | null
          telegram_message_id?: number | null
          theme: string
        }
        Update: {
          caption?: string | null
          card_date?: string
          created_at?: string
          error_message?: string | null
          id?: string
          image_prompt?: string | null
          image_url?: string | null
          sent_at?: string | null
          slot_hour?: number
          status?: string
          telegram_chat_id?: string | null
          telegram_message_id?: number | null
          theme?: string
        }
        Relationships: []
      }
      telegram_engagement: {
        Row: {
          chat_id: string
          clicks: number
          id: string
          message_id: number
          reactions: Json | null
          updated_at: string
          views: number
        }
        Insert: {
          chat_id: string
          clicks?: number
          id?: string
          message_id: number
          reactions?: Json | null
          updated_at?: string
          views?: number
        }
        Update: {
          chat_id?: string
          clicks?: number
          id?: string
          message_id?: number
          reactions?: Json | null
          updated_at?: string
          views?: number
        }
        Relationships: []
      }
      telegram_message_queue: {
        Row: {
          approved_by: string | null
          channel_kind: string
          created_at: string
          dedup_key: string | null
          error: string | null
          id: string
          message_id: number | null
          payload: Json
          scheduled_for: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          approved_by?: string | null
          channel_kind: string
          created_at?: string
          dedup_key?: string | null
          error?: string | null
          id?: string
          message_id?: number | null
          payload: Json
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          channel_kind?: string
          created_at?: string
          dedup_key?: string | null
          error?: string | null
          id?: string
          message_id?: number | null
          payload?: Json
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      telegram_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          message_type: string
          sent_at: string
          sent_by: string | null
          success: boolean
          telegram_response: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          message_type?: string
          sent_at?: string
          sent_by?: string | null
          success?: boolean
          telegram_response?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          message_type?: string
          sent_at?: string
          sent_by?: string | null
          success?: boolean
          telegram_response?: Json | null
        }
        Relationships: []
      }
      telegram_mix_broadcasts: {
        Row: {
          chat_id: string | null
          combined_odds: number | null
          id: string
          picks: Json
          picks_lost: number
          picks_pending: number
          picks_won: number
          preset_id: string | null
          preset_name: string | null
          result_status: string
          roi_pct: number | null
          sent_at: string
          telegram_message_id: number | null
          total_picks: number
          validated_at: string | null
        }
        Insert: {
          chat_id?: string | null
          combined_odds?: number | null
          id?: string
          picks?: Json
          picks_lost?: number
          picks_pending?: number
          picks_won?: number
          preset_id?: string | null
          preset_name?: string | null
          result_status?: string
          roi_pct?: number | null
          sent_at?: string
          telegram_message_id?: number | null
          total_picks?: number
          validated_at?: string | null
        }
        Update: {
          chat_id?: string | null
          combined_odds?: number | null
          id?: string
          picks?: Json
          picks_lost?: number
          picks_pending?: number
          picks_won?: number
          preset_id?: string | null
          preset_name?: string | null
          result_status?: string
          roi_pct?: number | null
          sent_at?: string
          telegram_message_id?: number | null
          total_picks?: number
          validated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telegram_mix_broadcasts_preset_id_fkey"
            columns: ["preset_id"]
            isOneToOne: false
            referencedRelation: "telegram_mix_presets"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_mix_presets: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          last_run_at: string | null
          league_ids: string[]
          market_types: string[]
          max_odds: number | null
          max_per_league: number
          min_odds: number | null
          min_probability: number
          name: string
          next_run_at: string | null
          risk_mix: Json
          schedule_cron: string | null
          target_channels: string[]
          time_window_hours: number
          total_picks: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          league_ids?: string[]
          market_types?: string[]
          max_odds?: number | null
          max_per_league?: number
          min_odds?: number | null
          min_probability?: number
          name: string
          next_run_at?: string | null
          risk_mix?: Json
          schedule_cron?: string | null
          target_channels?: string[]
          time_window_hours?: number
          total_picks?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          league_ids?: string[]
          market_types?: string[]
          max_odds?: number | null
          max_per_league?: number
          min_odds?: number | null
          min_probability?: number
          name?: string
          next_run_at?: string | null
          risk_mix?: Json
          schedule_cron?: string | null
          target_channels?: string[]
          time_window_hours?: number
          total_picks?: number
          updated_at?: string
        }
        Relationships: []
      }
      telegram_preferences: {
        Row: {
          created_at: string
          elite_only: boolean
          frequency: string
          id: string
          leagues: string[]
          live_alerts: boolean
          markets: string[]
          min_confidence: number
          result_alerts: boolean
          telegram_user_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          elite_only?: boolean
          frequency?: string
          id?: string
          leagues?: string[]
          live_alerts?: boolean
          markets?: string[]
          min_confidence?: number
          result_alerts?: boolean
          telegram_user_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          elite_only?: boolean
          frequency?: string
          id?: string
          leagues?: string[]
          live_alerts?: boolean
          markets?: string[]
          min_confidence?: number
          result_alerts?: boolean
          telegram_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_preferences_telegram_user_id_fkey"
            columns: ["telegram_user_id"]
            isOneToOne: true
            referencedRelation: "telegram_users"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_send_errors: {
        Row: {
          attempts: number
          chat_id: string | null
          created_at: string
          dedup_key: string | null
          endpoint: string
          error_message: string
          id: string
          payload: Json | null
          resolved: boolean
          retry_after: number | null
          status_code: number | null
        }
        Insert: {
          attempts?: number
          chat_id?: string | null
          created_at?: string
          dedup_key?: string | null
          endpoint: string
          error_message: string
          id?: string
          payload?: Json | null
          resolved?: boolean
          retry_after?: number | null
          status_code?: number | null
        }
        Update: {
          attempts?: number
          chat_id?: string | null
          created_at?: string
          dedup_key?: string | null
          endpoint?: string
          error_message?: string
          id?: string
          payload?: Json | null
          resolved?: boolean
          retry_after?: number | null
          status_code?: number | null
        }
        Relationships: []
      }
      telegram_send_metrics: {
        Row: {
          attempts: number
          chat_id: string | null
          created_at: string
          dedup_key: string | null
          duration_ms: number
          endpoint: string
          error_message: string | null
          id: string
          mode: string | null
          status_code: number | null
          success: boolean
        }
        Insert: {
          attempts?: number
          chat_id?: string | null
          created_at?: string
          dedup_key?: string | null
          duration_ms: number
          endpoint: string
          error_message?: string | null
          id?: string
          mode?: string | null
          status_code?: number | null
          success: boolean
        }
        Update: {
          attempts?: number
          chat_id?: string | null
          created_at?: string
          dedup_key?: string | null
          duration_ms?: number
          endpoint?: string
          error_message?: string | null
          id?: string
          mode?: string | null
          status_code?: number | null
          success?: boolean
        }
        Relationships: []
      }
      telegram_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      telegram_signal_history: {
        Row: {
          channel_kind: string
          chat_id: string
          id: string
          match_id: string | null
          message_id: number | null
          oracle_consensus: Json | null
          payload: Json | null
          prediction_id: string | null
          sent_at: string
        }
        Insert: {
          channel_kind: string
          chat_id: string
          id?: string
          match_id?: string | null
          message_id?: number | null
          oracle_consensus?: Json | null
          payload?: Json | null
          prediction_id?: string | null
          sent_at?: string
        }
        Update: {
          channel_kind?: string
          chat_id?: string
          id?: string
          match_id?: string | null
          message_id?: number | null
          oracle_consensus?: Json | null
          payload?: Json | null
          prediction_id?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_signal_history_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telegram_signal_history_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_users: {
        Row: {
          app_user_id: string | null
          created_at: string
          first_name: string | null
          id: string
          is_active: boolean
          joined_at: string
          language: string
          last_active_at: string
          telegram_id: number
          tier: string
          updated_at: string
          username: string | null
        }
        Insert: {
          app_user_id?: string | null
          created_at?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          joined_at?: string
          language?: string
          last_active_at?: string
          telegram_id: number
          tier?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          app_user_id?: string | null
          created_at?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          joined_at?: string
          language?: string
          last_active_at?: string
          telegram_id?: number
          tier?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      tip_packages: {
        Row: {
          created_at: string
          description: string
          duration_days: number
          features: Json
          id: string
          is_active: boolean | null
          is_popular: boolean | null
          name: string
          price: number
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          duration_days: number
          features?: Json
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          name: string
          price: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          duration_days?: number
          features?: Json
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          name?: string
          price?: number
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tipster_followers: {
        Row: {
          created_at: string
          follower_id: string
          id: string
          tipster_id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          id?: string
          tipster_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          id?: string
          tipster_id?: string
        }
        Relationships: []
      }
      tipster_profiles: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          is_verified: boolean
          price_monthly: number
          rating: number | null
          specialty: string
          stripe_price_id: string | null
          stripe_product_id: string | null
          total_subscribers: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          is_verified?: boolean
          price_monthly: number
          rating?: number | null
          specialty: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          total_subscribers?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          is_verified?: boolean
          price_monthly?: number
          rating?: number | null
          specialty?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          total_subscribers?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tipster_reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rating: number
          reviewer_id: string
          tipster_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          reviewer_id: string
          tipster_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          reviewer_id?: string
          tipster_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tipster_reviews_tipster_id_fkey"
            columns: ["tipster_id"]
            isOneToOne: false
            referencedRelation: "tipster_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      tipster_subscriptions: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          started_at: string
          status: string
          stripe_subscription_id: string | null
          subscriber_id: string
          tipster_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          started_at?: string
          status?: string
          stripe_subscription_id?: string | null
          subscriber_id: string
          tipster_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          started_at?: string
          status?: string
          stripe_subscription_id?: string | null
          subscriber_id?: string
          tipster_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tipster_subscriptions_tipster_id_fkey"
            columns: ["tipster_id"]
            isOneToOne: false
            referencedRelation: "tipster_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      tournament_participants: {
        Row: {
          id: string
          joined_at: string
          points: number | null
          roi: number | null
          total_bets: number | null
          tournament_id: string
          user_id: string
          won_bets: number | null
        }
        Insert: {
          id?: string
          joined_at?: string
          points?: number | null
          roi?: number | null
          total_bets?: number | null
          tournament_id: string
          user_id: string
          won_bets?: number | null
        }
        Update: {
          id?: string
          joined_at?: string
          points?: number | null
          roi?: number | null
          total_bets?: number | null
          tournament_id?: string
          user_id?: string
          won_bets?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tournament_participants_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_rankings: {
        Row: {
          id: string
          rank: number
          score: number
          tournament_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          rank: number
          score: number
          tournament_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          rank?: number
          score?: number
          tournament_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_rankings_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string
          id: string
          is_active: boolean
          is_public: boolean
          max_participants: number | null
          mode: string
          name: string
          prize_type: string
          prize_value: string | null
          start_date: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          max_participants?: number | null
          mode?: string
          name: string
          prize_type?: string
          prize_value?: string | null
          start_date: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string
          id?: string
          is_active?: boolean
          is_public?: boolean
          max_participants?: number | null
          mode?: string
          name?: string
          prize_type?: string
          prize_value?: string | null
          start_date?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_messages: {
        Row: {
          conversation_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          read_at: string | null
          recipient_id: string
          sender_id: string
          subject: string | null
        }
        Insert: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
          subject?: string | null
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          match_id: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          match_id?: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          match_id?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_onboarding: {
        Row: {
          completed_steps: string[]
          created_at: string
          id: string
          tutorial_completed: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_steps?: string[]
          created_at?: string
          id?: string
          tutorial_completed?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_steps?: string[]
          created_at?: string
          id?: string
          tutorial_completed?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_profiles_settings: {
        Row: {
          country: string | null
          created_at: string
          favorite_leagues: string[] | null
          id: string
          language: string | null
          preferred_markets: string[] | null
          risk_profile: string
          updated_at: string
          user_id: string
        }
        Insert: {
          country?: string | null
          created_at?: string
          favorite_leagues?: string[] | null
          id?: string
          language?: string | null
          preferred_markets?: string[] | null
          risk_profile?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          country?: string | null
          created_at?: string
          favorite_leagues?: string[] | null
          id?: string
          language?: string | null
          preferred_markets?: string[] | null
          risk_profile?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sentiment_votes: {
        Row: {
          created_at: string
          id: string
          market_name: string
          market_type: string
          match_id: string
          sentiment: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          market_name: string
          market_type: string
          match_id: string
          sentiment: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          market_name?: string
          market_type?: string
          match_id?: string
          sentiment?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sentiment_votes_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_bets: {
        Row: {
          bet_amount: number
          created_at: string
          id: string
          market_name: string
          market_type: string
          match_id: string
          odds: number
          potential_return: number
          prediction_id: string | null
          profit_loss: number | null
          result: string | null
          settled_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          bet_amount: number
          created_at?: string
          id?: string
          market_name: string
          market_type: string
          match_id: string
          odds?: number
          potential_return: number
          prediction_id?: string | null
          profit_loss?: number | null
          result?: string | null
          settled_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          bet_amount?: number
          created_at?: string
          id?: string
          market_name?: string
          market_type?: string
          match_id?: string
          odds?: number
          potential_return?: number
          prediction_id?: string | null
          profit_loss?: number | null
          result?: string | null
          settled_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_bets_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_bets_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "predictions"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          initial_balance: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          initial_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          initial_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          invitation_sent_at: string | null
          notes: string | null
          phone: string | null
          position: number | null
          reason: string | null
          referral_source: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          invitation_sent_at?: string | null
          notes?: string | null
          phone?: string | null
          position?: number | null
          reason?: string | null
          referral_source?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          invitation_sent_at?: string | null
          notes?: string | null
          phone?: string | null
          position?: number | null
          reason?: string | null
          referral_source?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      wc2026_agent_logs: {
        Row: {
          agent_slug: string | null
          created_at: string
          duration_ms: number | null
          error: string | null
          id: string
          level: string
          match_id: string | null
          message: string | null
          meta: Json | null
          success: boolean | null
        }
        Insert: {
          agent_slug?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          level?: string
          match_id?: string | null
          message?: string | null
          meta?: Json | null
          success?: boolean | null
        }
        Update: {
          agent_slug?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          level?: string
          match_id?: string | null
          message?: string | null
          meta?: Json | null
          success?: boolean | null
        }
        Relationships: []
      }
      wc2026_agent_outputs: {
        Row: {
          agent_slug: string
          confidence: number | null
          created_at: string
          duration_ms: number | null
          external_match_id: string | null
          id: string
          insight: string | null
          match_id: string | null
          output: Json
          validated_at: string | null
          was_accurate: boolean | null
        }
        Insert: {
          agent_slug: string
          confidence?: number | null
          created_at?: string
          duration_ms?: number | null
          external_match_id?: string | null
          id?: string
          insight?: string | null
          match_id?: string | null
          output: Json
          validated_at?: string | null
          was_accurate?: boolean | null
        }
        Update: {
          agent_slug?: string
          confidence?: number | null
          created_at?: string
          duration_ms?: number | null
          external_match_id?: string | null
          id?: string
          insight?: string | null
          match_id?: string | null
          output?: Json
          validated_at?: string | null
          was_accurate?: boolean | null
        }
        Relationships: []
      }
      wc2026_agent_performance: {
        Row: {
          accuracy: number | null
          agent_id: string
          brier: number | null
          context_key: string | null
          contribution: number | null
          id: string
          impact_score: number | null
          match_id: string | null
          phase: string | null
          recorded_at: string
          team_id: string | null
        }
        Insert: {
          accuracy?: number | null
          agent_id: string
          brier?: number | null
          context_key?: string | null
          contribution?: number | null
          id?: string
          impact_score?: number | null
          match_id?: string | null
          phase?: string | null
          recorded_at?: string
          team_id?: string | null
        }
        Update: {
          accuracy?: number | null
          agent_id?: string
          brier?: number | null
          context_key?: string | null
          contribution?: number | null
          id?: string
          impact_score?: number | null
          match_id?: string | null
          phase?: string | null
          recorded_at?: string
          team_id?: string | null
        }
        Relationships: []
      }
      wc2026_agent_reputation: {
        Row: {
          agent_id: string
          contribution_score: number
          correct_predictions: number
          created_at: string
          global_score: number
          historical_score: number
          hit_rate: number
          id: string
          last_recalibrated_at: string | null
          metadata: Json
          miss_rate: number
          rating: number
          recent_score: number
          total_predictions: number
          updated_at: string
        }
        Insert: {
          agent_id: string
          contribution_score?: number
          correct_predictions?: number
          created_at?: string
          global_score?: number
          historical_score?: number
          hit_rate?: number
          id?: string
          last_recalibrated_at?: string | null
          metadata?: Json
          miss_rate?: number
          rating?: number
          recent_score?: number
          total_predictions?: number
          updated_at?: string
        }
        Update: {
          agent_id?: string
          contribution_score?: number
          correct_predictions?: number
          created_at?: string
          global_score?: number
          historical_score?: number
          hit_rate?: number
          id?: string
          last_recalibrated_at?: string | null
          metadata?: Json
          miss_rate?: number
          rating?: number
          recent_score?: number
          total_predictions?: number
          updated_at?: string
        }
        Relationships: []
      }
      wc2026_agents: {
        Row: {
          config: Json
          created_at: string
          current_score: number
          description: string | null
          id: string
          is_active: boolean
          model: string
          name: string
          role: string
          slug: string
          system_prompt: string | null
          total_hits: number
          total_misses: number
          total_runs: number
          updated_at: string
          weight: number
        }
        Insert: {
          config?: Json
          created_at?: string
          current_score?: number
          description?: string | null
          id?: string
          is_active?: boolean
          model?: string
          name: string
          role: string
          slug: string
          system_prompt?: string | null
          total_hits?: number
          total_misses?: number
          total_runs?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          config?: Json
          created_at?: string
          current_score?: number
          description?: string | null
          id?: string
          is_active?: boolean
          model?: string
          name?: string
          role?: string
          slug?: string
          system_prompt?: string | null
          total_hits?: number
          total_misses?: number
          total_runs?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      wc2026_ai_performance: {
        Row: {
          accuracy: number | null
          agent_slug: string
          avg_confidence: number | null
          created_at: string
          hits: number | null
          id: string
          impact_score: number | null
          misses: number | null
          period: string
          period_start: string
          total_runs: number | null
        }
        Insert: {
          accuracy?: number | null
          agent_slug: string
          avg_confidence?: number | null
          created_at?: string
          hits?: number | null
          id?: string
          impact_score?: number | null
          misses?: number | null
          period?: string
          period_start: string
          total_runs?: number | null
        }
        Update: {
          accuracy?: number | null
          agent_slug?: string
          avg_confidence?: number | null
          created_at?: string
          hits?: number | null
          id?: string
          impact_score?: number | null
          misses?: number | null
          period?: string
          period_start?: string
          total_runs?: number | null
        }
        Relationships: []
      }
      wc2026_calibration_logs: {
        Row: {
          adjustments: Json
          agents_affected: string[]
          created_at: string
          duration_ms: number | null
          id: string
          metrics: Json
          run_type: string
          triggered_by: string | null
        }
        Insert: {
          adjustments?: Json
          agents_affected?: string[]
          created_at?: string
          duration_ms?: number | null
          id?: string
          metrics?: Json
          run_type: string
          triggered_by?: string | null
        }
        Update: {
          adjustments?: Json
          agents_affected?: string[]
          created_at?: string
          duration_ms?: number | null
          id?: string
          metrics?: Json
          run_type?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      wc2026_confidence_engine: {
        Row: {
          components: Json
          confidence_level: string
          confidence_score: number
          created_at: string
          id: string
          match_id: string
          stable: boolean
        }
        Insert: {
          components?: Json
          confidence_level?: string
          confidence_score?: number
          created_at?: string
          id?: string
          match_id: string
          stable?: boolean
        }
        Update: {
          components?: Json
          confidence_level?: string
          confidence_score?: number
          created_at?: string
          id?: string
          match_id?: string
          stable?: boolean
        }
        Relationships: []
      }
      wc2026_consensus_engine: {
        Row: {
          agents_used: string[]
          confidence: number | null
          created_at: string
          divergences: Json | null
          external_match_id: string | null
          final_score: number | null
          human_summary: string | null
          id: string
          match_id: string | null
          payload: Json | null
        }
        Insert: {
          agents_used?: string[]
          confidence?: number | null
          created_at?: string
          divergences?: Json | null
          external_match_id?: string | null
          final_score?: number | null
          human_summary?: string | null
          id?: string
          match_id?: string | null
          payload?: Json | null
        }
        Update: {
          agents_used?: string[]
          confidence?: number | null
          created_at?: string
          divergences?: Json | null
          external_match_id?: string | null
          final_score?: number | null
          human_summary?: string | null
          id?: string
          match_id?: string | null
          payload?: Json | null
        }
        Relationships: []
      }
      wc2026_contextual_scores: {
        Row: {
          agent_id: string
          context_key: string
          created_at: string
          hit_rate: number
          id: string
          sample_size: number
          score: number
          updated_at: string
        }
        Insert: {
          agent_id: string
          context_key: string
          created_at?: string
          hit_rate?: number
          id?: string
          sample_size?: number
          score?: number
          updated_at?: string
        }
        Update: {
          agent_id?: string
          context_key?: string
          created_at?: string
          hit_rate?: number
          id?: string
          sample_size?: number
          score?: number
          updated_at?: string
        }
        Relationships: []
      }
      wc2026_dynamic_weights: {
        Row: {
          agent_id: string
          base_weight: number
          context_key: string
          contextual_weight: number
          created_at: string
          current_weight: number
          id: string
          last_adjusted_at: string
          sample_size: number
          updated_at: string
        }
        Insert: {
          agent_id: string
          base_weight?: number
          context_key: string
          contextual_weight?: number
          created_at?: string
          current_weight?: number
          id?: string
          last_adjusted_at?: string
          sample_size?: number
          updated_at?: string
        }
        Update: {
          agent_id?: string
          base_weight?: number
          context_key?: string
          contextual_weight?: number
          created_at?: string
          current_weight?: number
          id?: string
          last_adjusted_at?: string
          sample_size?: number
          updated_at?: string
        }
        Relationships: []
      }
      wc2026_event_predictions: {
        Row: {
          created_at: string
          event_type: string
          id: string
          match_id: string | null
          probability: number | null
          rationale: string | null
          was_observed: boolean | null
          window_minutes: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          match_id?: string | null
          probability?: number | null
          rationale?: string | null
          was_observed?: boolean | null
          window_minutes?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          match_id?: string | null
          probability?: number | null
          rationale?: string | null
          was_observed?: boolean | null
          window_minutes?: string | null
        }
        Relationships: []
      }
      wc2026_game_context: {
        Row: {
          classified_by: string
          created_at: string
          emotional_load: number
          id: string
          intensity: number
          knockout: boolean
          match_id: string
          metadata: Json
          physical_load: number
          pressure_index: number
          primary_type: string
          rivalry: boolean
          secondary_types: string[]
          tactical_complexity: number
          updated_at: string
          zebra_potential: number
        }
        Insert: {
          classified_by?: string
          created_at?: string
          emotional_load?: number
          id?: string
          intensity?: number
          knockout?: boolean
          match_id: string
          metadata?: Json
          physical_load?: number
          pressure_index?: number
          primary_type: string
          rivalry?: boolean
          secondary_types?: string[]
          tactical_complexity?: number
          updated_at?: string
          zebra_potential?: number
        }
        Update: {
          classified_by?: string
          created_at?: string
          emotional_load?: number
          id?: string
          intensity?: number
          knockout?: boolean
          match_id?: string
          metadata?: Json
          physical_load?: number
          pressure_index?: number
          primary_type?: string
          rivalry?: boolean
          secondary_types?: string[]
          tactical_complexity?: number
          updated_at?: string
          zebra_potential?: number
        }
        Relationships: []
      }
      wc2026_live_momentum: {
        Row: {
          created_at: string
          energy_level: number | null
          id: string
          match_id: string | null
          minute: number | null
          momentum_away: number | null
          momentum_home: number | null
          narrative: string | null
          payload: Json | null
          pressure_index: number | null
        }
        Insert: {
          created_at?: string
          energy_level?: number | null
          id?: string
          match_id?: string | null
          minute?: number | null
          momentum_away?: number | null
          momentum_home?: number | null
          narrative?: string | null
          payload?: Json | null
          pressure_index?: number | null
        }
        Update: {
          created_at?: string
          energy_level?: number | null
          id?: string
          match_id?: string | null
          minute?: number | null
          momentum_away?: number | null
          momentum_home?: number | null
          narrative?: string | null
          payload?: Json | null
          pressure_index?: number | null
        }
        Relationships: []
      }
      wc2026_market_analysis: {
        Row: {
          consensus_strength: number | null
          created_at: string
          divergence_score: number | null
          id: string
          market_signals: Json | null
          match_id: string | null
          notes: string | null
        }
        Insert: {
          consensus_strength?: number | null
          created_at?: string
          divergence_score?: number | null
          id?: string
          market_signals?: Json | null
          match_id?: string | null
          notes?: string | null
        }
        Update: {
          consensus_strength?: number | null
          created_at?: string
          divergence_score?: number | null
          id?: string
          market_signals?: Json | null
          match_id?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      wc2026_match_analysis: {
        Row: {
          created_at: string
          external_match_id: string | null
          final_confidence: number | null
          generated_by: Json | null
          highlights: Json | null
          id: string
          match_id: string | null
          summary: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          external_match_id?: string | null
          final_confidence?: number | null
          generated_by?: Json | null
          highlights?: Json | null
          id?: string
          match_id?: string | null
          summary?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          external_match_id?: string | null
          final_confidence?: number | null
          generated_by?: Json | null
          highlights?: Json | null
          id?: string
          match_id?: string | null
          summary?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      wc2026_post_match_learning: {
        Row: {
          agents_correct: string[]
          agents_incorrect: string[]
          applied_adjustments: Json
          consensus_was_correct: boolean | null
          context_snapshot: Json
          created_at: string
          detected_patterns: Json
          id: string
          match_id: string
          why_failed: string | null
          why_succeeded: string | null
        }
        Insert: {
          agents_correct?: string[]
          agents_incorrect?: string[]
          applied_adjustments?: Json
          consensus_was_correct?: boolean | null
          context_snapshot?: Json
          created_at?: string
          detected_patterns?: Json
          id?: string
          match_id: string
          why_failed?: string | null
          why_succeeded?: string | null
        }
        Update: {
          agents_correct?: string[]
          agents_incorrect?: string[]
          applied_adjustments?: Json
          consensus_was_correct?: boolean | null
          context_snapshot?: Json
          created_at?: string
          detected_patterns?: Json
          id?: string
          match_id?: string
          why_failed?: string | null
          why_succeeded?: string | null
        }
        Relationships: []
      }
      wc2026_prediction_accuracy: {
        Row: {
          actual: Json | null
          agent_id: string
          brier_score: number | null
          calculated_at: string
          confidence_at_pred: number | null
          context_key: string | null
          created_at: string
          id: string
          match_id: string
          predicted: Json
          was_accurate: boolean | null
          weight_used: number | null
        }
        Insert: {
          actual?: Json | null
          agent_id: string
          brier_score?: number | null
          calculated_at?: string
          confidence_at_pred?: number | null
          context_key?: string | null
          created_at?: string
          id?: string
          match_id: string
          predicted: Json
          was_accurate?: boolean | null
          weight_used?: number | null
        }
        Update: {
          actual?: Json | null
          agent_id?: string
          brier_score?: number | null
          calculated_at?: string
          confidence_at_pred?: number | null
          context_key?: string | null
          created_at?: string
          id?: string
          match_id?: string
          predicted?: Json
          was_accurate?: boolean | null
          weight_used?: number | null
        }
        Relationships: []
      }
      wc2026_psychology: {
        Row: {
          away_emotional_state: string | null
          created_at: string
          home_emotional_state: string | null
          id: string
          match_id: string | null
          notes: string | null
          pressure_away: number | null
          pressure_home: number | null
          risk_factors: Json | null
        }
        Insert: {
          away_emotional_state?: string | null
          created_at?: string
          home_emotional_state?: string | null
          id?: string
          match_id?: string | null
          notes?: string | null
          pressure_away?: number | null
          pressure_home?: number | null
          risk_factors?: Json | null
        }
        Update: {
          away_emotional_state?: string | null
          created_at?: string
          home_emotional_state?: string | null
          id?: string
          match_id?: string | null
          notes?: string | null
          pressure_away?: number | null
          pressure_home?: number | null
          risk_factors?: Json | null
        }
        Relationships: []
      }
      wc2026_tactical_analysis: {
        Row: {
          away_formation: string | null
          created_at: string
          home_formation: string | null
          id: string
          key_battles: Json | null
          match_id: string | null
          notes: string | null
          transitions: Json | null
        }
        Insert: {
          away_formation?: string | null
          created_at?: string
          home_formation?: string | null
          id?: string
          key_battles?: Json | null
          match_id?: string | null
          notes?: string | null
          transitions?: Json | null
        }
        Update: {
          away_formation?: string | null
          created_at?: string
          home_formation?: string | null
          id?: string
          key_battles?: Json | null
          match_id?: string | null
          notes?: string | null
          transitions?: Json | null
        }
        Relationships: []
      }
      wc2026_uncertainty_engine: {
        Row: {
          bad_signals: boolean
          chaotic_context: boolean
          created_at: string
          high_divergence: boolean
          id: string
          match_id: string
          reasoning: string | null
          recommendation_dampener: number
          uncertainty_score: number
        }
        Insert: {
          bad_signals?: boolean
          chaotic_context?: boolean
          created_at?: string
          high_divergence?: boolean
          id?: string
          match_id: string
          reasoning?: string | null
          recommendation_dampener?: number
          uncertainty_score?: number
        }
        Update: {
          bad_signals?: boolean
          chaotic_context?: boolean
          created_at?: string
          high_divergence?: boolean
          id?: string
          match_id?: string
          reasoning?: string | null
          recommendation_dampener?: number
          uncertainty_score?: number
        }
        Relationships: []
      }
      wc2026_user_behavior: {
        Row: {
          agent_slug: string | null
          created_at: string
          event_type: string
          id: string
          match_id: string | null
          payload: Json | null
          user_id: string
        }
        Insert: {
          agent_slug?: string | null
          created_at?: string
          event_type: string
          id?: string
          match_id?: string | null
          payload?: Json | null
          user_id: string
        }
        Update: {
          agent_slug?: string | null
          created_at?: string
          event_type?: string
          id?: string
          match_id?: string | null
          payload?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      wc2026_user_engagement: {
        Row: {
          agents_viewed: string[] | null
          created_at: string
          duration_seconds: number | null
          id: string
          screens_visited: number | null
          session_end: string | null
          session_start: string
          user_id: string
        }
        Insert: {
          agents_viewed?: string[] | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          screens_visited?: number | null
          session_end?: string | null
          session_start?: string
          user_id: string
        }
        Update: {
          agents_viewed?: string[] | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          screens_visited?: number | null
          session_end?: string | null
          session_start?: string
          user_id?: string
        }
        Relationships: []
      }
      wc2026_world_cup_memory: {
        Row: {
          created_at: string
          id: string
          last_seen_at: string | null
          observation: Json
          pattern_key: string
          sample_size: number
          strength: number
          team_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_seen_at?: string | null
          observation?: Json
          pattern_key: string
          sample_size?: number
          strength?: number
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_seen_at?: string | null
          observation?: Json
          pattern_key?: string
          sample_size?: number
          strength?: number
          team_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      worldcup_ai_predictions: {
        Row: {
          analysis_summary: string | null
          away_win_probability: number
          btts_no_probability: number | null
          btts_yes_probability: number | null
          confidence_level: string
          created_at: string
          draw_probability: number
          home_win_probability: number
          id: string
          key_factors: Json | null
          match_id: string
          over_15_probability: number | null
          over_25_probability: number | null
          recommended_bet: string
          recommended_bet_odds: number | null
          recommended_bet_probability: number
          under_25_probability: number | null
          updated_at: string
          validated_at: string | null
          was_correct: boolean | null
        }
        Insert: {
          analysis_summary?: string | null
          away_win_probability?: number
          btts_no_probability?: number | null
          btts_yes_probability?: number | null
          confidence_level?: string
          created_at?: string
          draw_probability?: number
          home_win_probability?: number
          id?: string
          key_factors?: Json | null
          match_id: string
          over_15_probability?: number | null
          over_25_probability?: number | null
          recommended_bet: string
          recommended_bet_odds?: number | null
          recommended_bet_probability: number
          under_25_probability?: number | null
          updated_at?: string
          validated_at?: string | null
          was_correct?: boolean | null
        }
        Update: {
          analysis_summary?: string | null
          away_win_probability?: number
          btts_no_probability?: number | null
          btts_yes_probability?: number | null
          confidence_level?: string
          created_at?: string
          draw_probability?: number
          home_win_probability?: number
          id?: string
          key_factors?: Json | null
          match_id?: string
          over_15_probability?: number | null
          over_25_probability?: number | null
          recommended_bet?: string
          recommended_bet_odds?: number | null
          recommended_bet_probability?: number
          under_25_probability?: number | null
          updated_at?: string
          validated_at?: string | null
          was_correct?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_ai_predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_badges: {
        Row: {
          bonus_points: number | null
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          points_bonus: number | null
          rarity: string
          requirement_type: string
          requirement_value: number
        }
        Insert: {
          bonus_points?: number | null
          created_at?: string
          description: string
          icon: string
          id?: string
          name: string
          points_bonus?: number | null
          rarity?: string
          requirement_type: string
          requirement_value?: number
        }
        Update: {
          bonus_points?: number | null
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          points_bonus?: number | null
          rarity?: string
          requirement_type?: string
          requirement_value?: number
        }
        Relationships: []
      }
      worldcup_chain_bets: {
        Row: {
          actual_payout: number | null
          chain_name: string | null
          coins_wagered: number | null
          completed_at: string | null
          created_at: string
          current_multiplier: number | null
          current_streak: number | null
          id: string
          matches: Json
          max_multiplier_reached: number | null
          potential_payout: number | null
          started_at: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          actual_payout?: number | null
          chain_name?: string | null
          coins_wagered?: number | null
          completed_at?: string | null
          created_at?: string
          current_multiplier?: number | null
          current_streak?: number | null
          id?: string
          matches?: Json
          max_multiplier_reached?: number | null
          potential_payout?: number | null
          started_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          actual_payout?: number | null
          chain_name?: string | null
          coins_wagered?: number | null
          completed_at?: string | null
          created_at?: string
          current_multiplier?: number | null
          current_streak?: number | null
          id?: string
          matches?: Json
          max_multiplier_reached?: number | null
          potential_payout?: number | null
          started_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      worldcup_champion_bets: {
        Row: {
          coins_wagered: number
          id: string
          odds_at_bet: number
          payout: number | null
          placed_at: string
          settled_at: string | null
          status: string
          team_id: string
          user_id: string
        }
        Insert: {
          coins_wagered?: number
          id?: string
          odds_at_bet?: number
          payout?: number | null
          placed_at?: string
          settled_at?: string | null
          status?: string
          team_id: string
          user_id: string
        }
        Update: {
          coins_wagered?: number
          id?: string
          odds_at_bet?: number
          payout?: number | null
          placed_at?: string
          settled_at?: string | null
          status?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_champion_bets_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_collectible_cards: {
        Row: {
          card_image_url: string | null
          card_rarity: string
          card_type: string
          correct_prediction: boolean | null
          created_at: string
          exact_score: boolean | null
          highlight_moment: string | null
          id: string
          match_id: string | null
          mood_rating: number | null
          personal_note: string | null
          user_id: string
          watched_at_stadium: boolean | null
          watched_live: boolean | null
          xp_earned: number | null
        }
        Insert: {
          card_image_url?: string | null
          card_rarity?: string
          card_type?: string
          correct_prediction?: boolean | null
          created_at?: string
          exact_score?: boolean | null
          highlight_moment?: string | null
          id?: string
          match_id?: string | null
          mood_rating?: number | null
          personal_note?: string | null
          user_id: string
          watched_at_stadium?: boolean | null
          watched_live?: boolean | null
          xp_earned?: number | null
        }
        Update: {
          card_image_url?: string | null
          card_rarity?: string
          card_type?: string
          correct_prediction?: boolean | null
          created_at?: string
          exact_score?: boolean | null
          highlight_moment?: string | null
          id?: string
          match_id?: string | null
          mood_rating?: number | null
          personal_note?: string | null
          user_id?: string
          watched_at_stadium?: boolean | null
          watched_live?: boolean | null
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_collectible_cards_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_fan_meetups: {
        Row: {
          city: string
          created_at: string
          current_attendees: number | null
          description: string | null
          id: string
          is_public: boolean | null
          match_id: string | null
          max_attendees: number | null
          meetup_date: string
          organizer_id: string
          status: string | null
          team_id: string | null
          venue_address: string | null
          venue_name: string | null
        }
        Insert: {
          city: string
          created_at?: string
          current_attendees?: number | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          match_id?: string | null
          max_attendees?: number | null
          meetup_date: string
          organizer_id: string
          status?: string | null
          team_id?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Update: {
          city?: string
          created_at?: string
          current_attendees?: number | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          match_id?: string | null
          max_attendees?: number | null
          meetup_date?: string
          organizer_id?: string
          status?: string | null
          team_id?: string | null
          venue_address?: string | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_fan_meetups_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worldcup_fan_meetups_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_fan_pulse: {
        Row: {
          confidence_level: number | null
          created_at: string
          excitement_level: number | null
          id: string
          last_updated: string | null
          match_id: string | null
          negative_mentions: number | null
          neutral_mentions: number | null
          positive_mentions: number | null
          sample_posts: Json | null
          sentiment_score: number | null
          team_id: string | null
          total_mentions: number | null
          trending_hashtags: string[] | null
        }
        Insert: {
          confidence_level?: number | null
          created_at?: string
          excitement_level?: number | null
          id?: string
          last_updated?: string | null
          match_id?: string | null
          negative_mentions?: number | null
          neutral_mentions?: number | null
          positive_mentions?: number | null
          sample_posts?: Json | null
          sentiment_score?: number | null
          team_id?: string | null
          total_mentions?: number | null
          trending_hashtags?: string[] | null
        }
        Update: {
          confidence_level?: number | null
          created_at?: string
          excitement_level?: number | null
          id?: string
          last_updated?: string | null
          match_id?: string | null
          negative_mentions?: number | null
          neutral_mentions?: number | null
          positive_mentions?: number | null
          sample_posts?: Json | null
          sentiment_score?: number | null
          team_id?: string | null
          total_mentions?: number | null
          trending_hashtags?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_fan_pulse_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worldcup_fan_pulse_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_favorite_tools: {
        Row: {
          created_at: string
          id: string
          tool_slug: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          tool_slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          tool_slug?: string
          user_id?: string
        }
        Relationships: []
      }
      worldcup_matches: {
        Row: {
          away_score: number | null
          away_team_id: string | null
          city: string | null
          created_at: string
          group_letter: string | null
          home_score: number | null
          home_team_id: string | null
          id: string
          match_date: string
          match_number: number | null
          stage: string
          status: string
          updated_at: string
          venue: string | null
        }
        Insert: {
          away_score?: number | null
          away_team_id?: string | null
          city?: string | null
          created_at?: string
          group_letter?: string | null
          home_score?: number | null
          home_team_id?: string | null
          id?: string
          match_date: string
          match_number?: number | null
          stage?: string
          status?: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          away_score?: number | null
          away_team_id?: string | null
          city?: string | null
          created_at?: string
          group_letter?: string | null
          home_score?: number | null
          home_team_id?: string | null
          id?: string
          match_date?: string
          match_number?: number | null
          stage?: string
          status?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worldcup_matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_meetup_attendees: {
        Row: {
          id: string
          joined_at: string | null
          meetup_id: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string | null
          meetup_id?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          meetup_id?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_meetup_attendees_meetup_id_fkey"
            columns: ["meetup_id"]
            isOneToOne: false
            referencedRelation: "worldcup_fan_meetups"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_predictions: {
        Row: {
          away_score: number
          coins_wagered: number
          created_at: string
          home_score: number
          id: string
          is_correct: boolean | null
          is_exact: boolean | null
          match_id: string
          points_earned: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          away_score: number
          coins_wagered?: number
          created_at?: string
          home_score: number
          id?: string
          is_correct?: boolean | null
          is_exact?: boolean | null
          match_id: string
          points_earned?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          away_score?: number
          coins_wagered?: number
          created_at?: string
          home_score?: number
          id?: string
          is_correct?: boolean | null
          is_exact?: boolean | null
          match_id?: string
          points_earned?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_presence_achievements: {
        Row: {
          achievement_description: string | null
          achievement_icon: string | null
          achievement_name: string
          achievement_type: string
          bonus_xp: number | null
          earned_at: string | null
          id: string
          match_id: string | null
          metadata: Json | null
          user_id: string
        }
        Insert: {
          achievement_description?: string | null
          achievement_icon?: string | null
          achievement_name: string
          achievement_type: string
          bonus_xp?: number | null
          earned_at?: string | null
          id?: string
          match_id?: string | null
          metadata?: Json | null
          user_id: string
        }
        Update: {
          achievement_description?: string | null
          achievement_icon?: string | null
          achievement_name?: string
          achievement_type?: string
          bonus_xp?: number | null
          earned_at?: string | null
          id?: string
          match_id?: string | null
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_presence_achievements_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_prophet_rankings: {
        Row: {
          accuracy_score: number | null
          created_at: string
          early_predictions_bonus: number | null
          group_stage_accuracy: number | null
          id: string
          knockout_accuracy: number | null
          prophet_level: string | null
          prophet_title: string | null
          special_achievements: Json | null
          streak_best: number | null
          streak_current: number | null
          total_points: number | null
          updated_at: string | null
          upset_predictions_correct: number | null
          user_id: string
        }
        Insert: {
          accuracy_score?: number | null
          created_at?: string
          early_predictions_bonus?: number | null
          group_stage_accuracy?: number | null
          id?: string
          knockout_accuracy?: number | null
          prophet_level?: string | null
          prophet_title?: string | null
          special_achievements?: Json | null
          streak_best?: number | null
          streak_current?: number | null
          total_points?: number | null
          updated_at?: string | null
          upset_predictions_correct?: number | null
          user_id: string
        }
        Update: {
          accuracy_score?: number | null
          created_at?: string
          early_predictions_bonus?: number | null
          group_stage_accuracy?: number | null
          id?: string
          knockout_accuracy?: number | null
          prophet_level?: string | null
          prophet_title?: string | null
          special_achievements?: Json | null
          streak_best?: number | null
          streak_current?: number | null
          total_points?: number | null
          updated_at?: string | null
          upset_predictions_correct?: number | null
          user_id?: string
        }
        Relationships: []
      }
      worldcup_rankings: {
        Row: {
          accuracy_rate: number | null
          best_rank: number | null
          coins_lost: number
          coins_won: number
          correct_predictions: number
          created_at: string
          current_rank: number | null
          exact_predictions: number
          id: string
          max_streak: number | null
          streak: number | null
          total_points: number
          total_predictions: number
          updated_at: string
          user_id: string
        }
        Insert: {
          accuracy_rate?: number | null
          best_rank?: number | null
          coins_lost?: number
          coins_won?: number
          correct_predictions?: number
          created_at?: string
          current_rank?: number | null
          exact_predictions?: number
          id?: string
          max_streak?: number | null
          streak?: number | null
          total_points?: number
          total_predictions?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          accuracy_rate?: number | null
          best_rank?: number | null
          coins_lost?: number
          coins_won?: number
          correct_predictions?: number
          created_at?: string
          current_rank?: number | null
          exact_predictions?: number
          id?: string
          max_streak?: number | null
          streak?: number | null
          total_points?: number
          total_predictions?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      worldcup_stadium_atmosphere: {
        Row: {
          atmosphere_rating: number | null
          audio_sample_url: string | null
          created_at: string
          crowd_type: string | null
          id: string
          match_id: string | null
          noise_level: number | null
          notable_chants: string[] | null
          stadium_name: string | null
          user_reports: number | null
        }
        Insert: {
          atmosphere_rating?: number | null
          audio_sample_url?: string | null
          created_at?: string
          crowd_type?: string | null
          id?: string
          match_id?: string | null
          noise_level?: number | null
          notable_chants?: string[] | null
          stadium_name?: string | null
          user_reports?: number | null
        }
        Update: {
          atmosphere_rating?: number | null
          audio_sample_url?: string | null
          created_at?: string
          crowd_type?: string | null
          id?: string
          match_id?: string | null
          noise_level?: number | null
          notable_chants?: string[] | null
          stadium_name?: string | null
          user_reports?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_stadium_atmosphere_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_teams: {
        Row: {
          api_team_id: number | null
          code: string
          continent: string | null
          country_en: string | null
          created_at: string
          fifa_ranking: number | null
          flag_emoji: string
          founded: number | null
          group_letter: string | null
          id: string
          is_host: boolean | null
          logo_url: string | null
          name: string
          updated_at: string
        }
        Insert: {
          api_team_id?: number | null
          code: string
          continent?: string | null
          country_en?: string | null
          created_at?: string
          fifa_ranking?: number | null
          flag_emoji: string
          founded?: number | null
          group_letter?: string | null
          id?: string
          is_host?: boolean | null
          logo_url?: string | null
          name: string
          updated_at?: string
        }
        Update: {
          api_team_id?: number | null
          code?: string
          continent?: string | null
          country_en?: string | null
          created_at?: string
          fifa_ranking?: number | null
          flag_emoji?: string
          founded?: number | null
          group_letter?: string | null
          id?: string
          is_host?: boolean | null
          logo_url?: string | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      worldcup_time_capsules: {
        Row: {
          audio_url: string | null
          best_player_prediction: string | null
          champion_prediction_id: string | null
          created_at: string
          expectations: string | null
          id: string
          is_locked: boolean | null
          mood_emoji: string | null
          opened_at: string | null
          personal_message: string | null
          photo_url: string | null
          top_scorer_prediction: string | null
          unlock_date: string | null
          user_id: string
        }
        Insert: {
          audio_url?: string | null
          best_player_prediction?: string | null
          champion_prediction_id?: string | null
          created_at?: string
          expectations?: string | null
          id?: string
          is_locked?: boolean | null
          mood_emoji?: string | null
          opened_at?: string | null
          personal_message?: string | null
          photo_url?: string | null
          top_scorer_prediction?: string | null
          unlock_date?: string | null
          user_id: string
        }
        Update: {
          audio_url?: string | null
          best_player_prediction?: string | null
          champion_prediction_id?: string | null
          created_at?: string
          expectations?: string | null
          id?: string
          is_locked?: boolean | null
          mood_emoji?: string | null
          opened_at?: string | null
          personal_message?: string | null
          photo_url?: string | null
          top_scorer_prediction?: string | null
          unlock_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_time_capsules_champion_prediction_id_fkey"
            columns: ["champion_prediction_id"]
            isOneToOne: false
            referencedRelation: "worldcup_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      worldcup_user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          match_id: string | null
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          match_id?: string | null
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          match_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldcup_user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "worldcup_badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worldcup_user_badges_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "worldcup_matches"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      package_purchases_safe: {
        Row: {
          amount_paid: number | null
          created_at: string | null
          expires_at: string | null
          id: string | null
          package_id: string | null
          status: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount_paid?: number | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          package_id?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount_paid?: number | null
          created_at?: string | null
          expires_at?: string | null
          id?: string | null
          package_id?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_purchases_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "tip_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          favorite_team: string | null
          full_name: string | null
          id: string | null
          is_verified: boolean | null
          show_stats: boolean | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          favorite_team?: string | null
          full_name?: never
          id?: string | null
          is_verified?: boolean | null
          show_stats?: never
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          favorite_team?: string | null
          full_name?: never
          id?: string | null
          is_verified?: boolean | null
          show_stats?: never
          username?: string | null
        }
        Relationships: []
      }
      tipster_subscriptions_safe: {
        Row: {
          created_at: string | null
          ends_at: string | null
          id: string | null
          started_at: string | null
          status: string | null
          subscriber_id: string | null
          tipster_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ends_at?: string | null
          id?: string | null
          started_at?: string | null
          status?: string | null
          subscriber_id?: string | null
          tipster_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ends_at?: string | null
          id?: string | null
          started_at?: string | null
          status?: string | null
          subscriber_id?: string | null
          tipster_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tipster_subscriptions_tipster_id_fkey"
            columns: ["tipster_id"]
            isOneToOne: false
            referencedRelation: "tipster_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Functions: {
      admin_send_notification: {
        Args: {
          p_audience?: string
          p_message: string
          p_title: string
          p_type?: string
        }
        Returns: Json
      }
      apply_partnership_key: { Args: { p_key_code: string }; Returns: Json }
      backfill_legacy_predictions: {
        Args: { p_batch_size?: number }
        Returns: Json
      }
      calculate_brier_score: {
        Args: { actual_result: boolean; predicted_prob: number }
        Returns: number
      }
      calculate_prophet_level: { Args: { accuracy: number }; Returns: string }
      calculate_tournament_ranking: {
        Args: { tournament_id_param: string }
        Returns: undefined
      }
      check_mutual_follow: {
        Args: { user_a: string; user_b: string }
        Returns: boolean
      }
      check_username_available: {
        Args: { p_user_id?: string; p_username: string }
        Returns: boolean
      }
      classify_prediction_values: {
        Args: {
          p_confidence_level: string
          p_consensus_score: number
          p_expected_value: number
          p_odds: number
          p_probability_stability: number
          p_quality_score: number
          p_risk_level: string
        }
        Returns: {
          out_category: string
          out_performance_score: number
          out_quality_score: number
        }[]
      }
      cleanup_old_finished_matches: {
        Args: { p_batch_size?: number; p_days_old?: number }
        Returns: number
      }
      cleanup_old_odds_history: {
        Args: { p_batch_size?: number; p_days_to_keep?: number }
        Returns: number
      }
      consolidate_pending_validations: { Args: never; Returns: number }
      determine_card_rarity: {
        Args: {
          correct_prediction: boolean
          exact_score: boolean
          watched_live: boolean
        }
        Returns: string
      }
      generate_partnership_key: { Args: never; Returns: string }
      get_active_push_tokens: {
        Args: { p_user_ids: string[] }
        Returns: {
          platform: string
          token: string
          user_id: string
        }[]
      }
      get_agent_weights: { Args: never; Returns: Json }
      get_or_create_conversation: {
        Args: { other_user_id: string }
        Returns: string
      }
      get_public_leaderboard: {
        Args: { limit_count?: number }
        Returns: {
          balance: number
          masked_user_id: string
          rank: number
        }[]
      }
      get_public_profile: {
        Args: { profile_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          favorite_team: string
          full_name: string
          id: string
          is_verified: boolean
          show_stats: boolean
          username: string
        }[]
      }
      get_public_profile_info: {
        Args: { profile_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: {
          role: Database["public"]["Enums"]["app_role"]
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_post_comments: {
        Args: { p_post_id: string }
        Returns: undefined
      }
      inspect_geocoding_cache_security: { Args: never; Returns: Json }
      log_agent_run: {
        Args: {
          p_agent_id: string
          p_confidence?: number
          p_duration_ms?: number
          p_error?: string
          p_match_id: string
          p_output: Json
          p_success?: boolean
        }
        Returns: string
      }
      normalize_match_status: { Args: { raw: string }; Returns: string }
      recalculate_accuracy_metrics: { Args: never; Returns: Json }
      recalculate_advanced_metrics: { Args: never; Returns: Json }
      update_user_role_from_stripe: {
        Args: { _product_id: string; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "premium" | "elite" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "premium", "elite", "user"],
    },
  },
} as const
