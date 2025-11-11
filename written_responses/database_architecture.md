# Database Architecture Description

## Overview
The basketball analytics system uses a PostgreSQL database with a normalized relational design to store player statistics, game data, and team information. The architecture follows Django ORM patterns with six core entities.

## Core Entities

### Primary Tables
- **Team**: Stores team information (id, name)
- **Game**: Tracks game metadata (id, date) 
- **Player**: Links players to teams (id, name, team_id)

### Action Tables
- **Shot**: Records shooting attempts with location data (player_id, game_id, action_type, points, shot_loc_x/y)
- **Pass**: Tracks passing actions with start/end coordinates (player_id, game_id, action_type, completed_pass, ball_start_loc_x/y, ball_end_loc_x/y)
- **Turnover**: Logs turnovers by location (player_id, game_id, action_type, tov_loc_x/y)

## Design Principles

**Normalization**: Eliminates data redundancy by separating teams, games, and players into distinct tables.

**Action Classification**: All actions (shots, passes, turnovers) include an `action_type` field supporting four categories:
- Pick & Roll
- Isolation  
- Post-up
- Off-Ball Screen

**Spatial Data**: Court coordinates stored as float fields for precise location tracking and visualization.

**Referential Integrity**: Foreign key constraints ensure data consistency between related entities.

## Performance Considerations
- Primary keys use integer IDs for efficient indexing
- Foreign key relationships enable fast joins for player statistics aggregation
- Action type filtering supports efficient querying by play style

This design enables comprehensive player analytics while maintaining data integrity and query performance for real-time visualization needs.
