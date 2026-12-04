export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string;
          client_id: string | null;
          created_at: string;
          description: string;
          id: string;
          occurred_at: string;
          title: string;
          user_id: string;
        };
        Insert: {
          activity_type: string;
          client_id?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          occurred_at?: string;
          title: string;
          user_id?: string;
        };
        Update: {
          activity_type?: string;
          client_id?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          occurred_at?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'activities_client_owner_fkey';
            columns: ['client_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      clients: {
        Row: {
          budget_max: number | null;
          budget_min: number | null;
          created_at: string;
          email: string | null;
          id: string;
          interest_level: string;
          is_priority: boolean;
          last_contacted_at: string | null;
          lead_source: string;
          name: string;
          next_follow_up_date: string | null;
          notes: string;
          phone: string;
          pipeline_stage: string;
          preferred_locations: string[];
          property_type: string;
          requirement: string;
          user_id: string;
        };
        Insert: {
          budget_max?: number | null;
          budget_min?: number | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          interest_level?: string;
          is_priority?: boolean;
          last_contacted_at?: string | null;
          lead_source?: string;
          name?: string;
          next_follow_up_date?: string | null;
          notes?: string;
          phone: string;
          pipeline_stage?: string;
          preferred_locations?: string[];
          property_type?: string;
          requirement?: string;
          user_id?: string;
        };
        Update: {
          budget_max?: number | null;
          budget_min?: number | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          interest_level?: string;
          is_priority?: boolean;
          last_contacted_at?: string | null;
          lead_source?: string;
          name?: string;
          next_follow_up_date?: string | null;
          notes?: string;
          phone?: string;
          pipeline_stage?: string;
          preferred_locations?: string[];
          property_type?: string;
          requirement?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      deals: {
        Row: {
          agreed_brokerage: number | null;
          brokerage_percentage: number | null;
          brokerage_received: number | null;
          client_id: string;
          created_at: string;
          deal_date: string;
          deal_number: string;
          deal_status: string;
          developer_or_seller: string;
          id: string;
          payment_status: string | null;
          property_name: string;
          property_transaction_value: number | null;
          remaining_balance: number | null;
          unit_details: string;
          units_sold: number | null;
          user_id: string;
        };
        Insert: {
          agreed_brokerage?: number | null;
          brokerage_percentage?: number | null;
          brokerage_received?: number | null;
          client_id: string;
          created_at?: string;
          deal_date?: string;
          deal_number: string;
          deal_status?: string;
          developer_or_seller?: string;
          id?: string;
          payment_status?: string | null;
          property_name?: string;
          property_transaction_value?: number | null;
          remaining_balance?: number | null;
          unit_details?: string;
          units_sold?: number | null;
          user_id?: string;
        };
        Update: {
          agreed_brokerage?: number | null;
          brokerage_percentage?: number | null;
          brokerage_received?: number | null;
          client_id?: string;
          created_at?: string;
          deal_date?: string;
          deal_number?: string;
          deal_status?: string;
          developer_or_seller?: string;
          id?: string;
          payment_status?: string | null;
          property_name?: string;
          property_transaction_value?: number | null;
          remaining_balance?: number | null;
          unit_details?: string;
          units_sold?: number | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'deals_client_id_user_id_fkey';
            columns: ['client_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      follow_ups: {
        Row: {
          client_id: string;
          created_at: string;
          due_time: string;
          id: string;
          note: string;
          priority: string;
          property_requirement: string;
          scheduled_date: string;
          status: string;
          user_id: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          due_time?: string;
          id?: string;
          note?: string;
          priority?: string;
          property_requirement?: string;
          scheduled_date: string;
          status?: string;
          user_id?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          due_time?: string;
          id?: string;
          note?: string;
          priority?: string;
          property_requirement?: string;
          scheduled_date?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'follow_ups_client_id_user_id_fkey';
            columns: ['client_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      interaction_logs: {
        Row: {
          client_id: string;
          follow_up_date: string | null;
          follow_up_time: string | null;
          id: string;
          interaction_type: string;
          notes: string;
          occurred_at: string;
          outcome: string;
          user_id: string;
        };
        Insert: {
          client_id: string;
          follow_up_date?: string | null;
          follow_up_time?: string | null;
          id?: string;
          interaction_type: string;
          notes?: string;
          occurred_at?: string;
          outcome: string;
          user_id?: string;
        };
        Update: {
          client_id?: string;
          follow_up_date?: string | null;
          follow_up_time?: string | null;
          id?: string;
          interaction_type?: string;
          notes?: string;
          occurred_at?: string;
          outcome?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'interaction_logs_client_id_user_id_fkey';
            columns: ['client_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      meetings: {
        Row: {
          client_id: string;
          created_at: string;
          id: string;
          location: string;
          meeting_type: string;
          notes: string;
          property_name: string;
          scheduled_at: string;
          status: string;
          user_id: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          id?: string;
          location?: string;
          meeting_type?: string;
          notes?: string;
          property_name?: string;
          scheduled_at: string;
          status?: string;
          user_id?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          id?: string;
          location?: string;
          meeting_type?: string;
          notes?: string;
          property_name?: string;
          scheduled_at?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'meetings_client_id_user_id_fkey';
            columns: ['client_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
