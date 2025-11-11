#!/usr/bin/env python
"""
Data loading script for OKC Technical Project
Loads JSON data from raw_data into PostgreSQL database
"""
import os
import sys
import django
import json
from datetime import datetime

# Add the parent directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app.dbmodels.models import Team, Game, Player, Shot, Pass, Turnover


def load_teams():
    """Load teams from teams.json"""
    teams_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'raw_data', 'teams.json')
    
    with open(teams_file, 'r') as f:
        teams_data = json.load(f)
    
    for team_data in teams_data:
        team, created = Team.objects.get_or_create(
            id=team_data['team_id'],
            defaults={'name': team_data['name']}
        )
        if created:
            print(f"Created team: {team.name}")
        else:
            print(f"Team already exists: {team.name}")


def load_games():
    """Load games from games.json"""
    games_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'raw_data', 'games.json')
    
    with open(games_file, 'r') as f:
        games_data = json.load(f)
    
    for game_data in games_data:
        # Parse date string
        date_obj = datetime.strptime(game_data['date'], '%Y-%m-%d').date()
        
        game, created = Game.objects.get_or_create(
            id=game_data['id'],
            defaults={'date': date_obj}
        )
        if created:
            print(f"Created game: {game.date}")
        else:
            print(f"Game already exists: {game.date}")


def load_players():
    """Load players from players.json"""
    players_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'raw_data', 'players.json')
    
    with open(players_file, 'r') as f:
        players_data = json.load(f)
    
    for player_data in players_data:
        # Create player
        player, created = Player.objects.get_or_create(
            id=player_data['player_id'],
            defaults={
                'name': player_data['name'],
                'team_id': player_data['team_id']
            }
        )
        if created:
            print(f"Created player: {player.name}")
        else:
            print(f"Player already exists: {player.name}")
        
        # Load shots
        for shot_data in player_data['shots']:
            Shot.objects.get_or_create(
                id=shot_data['id'],
                defaults={
                    'player_id': player_data['player_id'],
                    'game_id': shot_data['game_id'],
                    'action_type': shot_data['action_type'],
                    'points': shot_data['points'],
                    'shooting_foul_drawn': shot_data['shooting_foul_drawn'],
                    'shot_loc_x': shot_data['shot_loc_x'],
                    'shot_loc_y': shot_data['shot_loc_y']
                }
            )
        
        # Load passes
        for pass_data in player_data['passes']:
            Pass.objects.get_or_create(
                id=pass_data['id'],
                defaults={
                    'player_id': player_data['player_id'],
                    'game_id': pass_data['game_id'],
                    'action_type': pass_data['action_type'],
                    'completed_pass': pass_data['completed_pass'],
                    'potential_assist': pass_data['potential_assist'],
                    'turnover': pass_data['turnover'],
                    'ball_start_loc_x': pass_data['ball_start_loc_x'],
                    'ball_start_loc_y': pass_data['ball_start_loc_y'],
                    'ball_end_loc_x': pass_data['ball_end_loc_x'],
                    'ball_end_loc_y': pass_data['ball_end_loc_y']
                }
            )
        
        # Load turnovers
        for turnover_data in player_data['turnovers']:
            Turnover.objects.get_or_create(
                id=turnover_data['id'],
                defaults={
                    'player_id': player_data['player_id'],
                    'game_id': turnover_data['game_id'],
                    'action_type': turnover_data['action_type'],
                    'tov_loc_x': turnover_data['tov_loc_x'],
                    'tov_loc_y': turnover_data['tov_loc_y']
                }
            )


def main():
    """Main function to load all data"""
    print("Starting data loading process...")
    
    # Load data in order
    print("Loading teams...")
    load_teams()
    
    print("Loading games...")
    load_games()
    
    print("Loading players and their stats...")
    load_players()
    
    print("Data loading completed successfully!")
    
    # Print summary
    print(f"Total teams: {Team.objects.count()}")
    print(f"Total games: {Game.objects.count()}")
    print(f"Total players: {Player.objects.count()}")
    print(f"Total shots: {Shot.objects.count()}")
    print(f"Total passes: {Pass.objects.count()}")
    print(f"Total turnovers: {Turnover.objects.count()}")


if __name__ == '__main__':
    main()
