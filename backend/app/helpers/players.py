import json
import os
import random
from django.db.models import Sum, Count, Q

from app.dbmodels import models

def get_player_summary_stats(player_id: str):
    """Get player summary statistics from database"""
    try:
        player = models.Player.objects.get(id=int(player_id))
    except models.Player.DoesNotExist:
        # Return empty data if player doesn't exist
        return {
            "name": "Unknown Player",
            "playerID": int(player_id),
            "totalShotAttempts": 0,
            "totalPoints": 0,
            "totalPasses": 0,
            "totalPotentialAssists": 0,
            "totalTurnovers": 0,
            "totalPassingTurnovers": 0,
            "pickAndRollCount": 0,
            "isolationCount": 0,
            "postUpCount": 0,
            "offBallScreenCount": 0,
            "pickAndRoll": {"totalShotAttempts": 0, "totalPoints": 0, "totalPasses": 0, "totalPotentialAssists": 0, "totalTurnovers": 0, "totalPassingTurnovers": 0, "shots": [], "passes": [], "turnovers": []},
            "isolation": {"totalShotAttempts": 0, "totalPoints": 0, "totalPasses": 0, "totalPotentialAssists": 0, "totalTurnovers": 0, "totalPassingTurnovers": 0, "shots": [], "passes": [], "turnovers": []},
            "postUp": {"totalShotAttempts": 0, "totalPoints": 0, "totalPasses": 0, "totalPotentialAssists": 0, "totalTurnovers": 0, "totalPassingTurnovers": 0, "shots": [], "passes": [], "turnovers": []},
            "offBallScreen": {"totalShotAttempts": 0, "totalPoints": 0, "totalPasses": 0, "totalPotentialAssists": 0, "totalTurnovers": 0, "totalPassingTurnovers": 0, "shots": [], "passes": [], "turnovers": []}
        }
    
    # Get all shots for this player
    shots = models.Shot.objects.filter(player=player)
    
    # Get all passes for this player
    passes = models.Pass.objects.filter(player=player)
    
    # Get all turnovers for this player
    turnovers = models.Turnover.objects.filter(player=player)
    
    # Calculate totals
    total_shot_attempts = shots.count()
    total_points = shots.aggregate(total=Sum('points'))['total'] or 0
    total_passes = passes.count()
    total_potential_assists = passes.filter(potential_assist=True).count()
    total_turnovers = turnovers.count()
    total_passing_turnovers = passes.filter(turnover=True).count()
    
    # Count actions by type
    pick_and_roll_count = shots.filter(action_type='pickAndRoll').count()
    isolation_count = shots.filter(action_type='isolation').count()
    post_up_count = shots.filter(action_type='postUp').count()
    off_ball_screen_count = shots.filter(action_type='offBallScreen').count()
    
    def get_action_stats(action_type):
        """Get statistics for a specific action type"""
        action_shots = shots.filter(action_type=action_type)
        action_passes = passes.filter(action_type=action_type)
        action_turnovers = turnovers.filter(action_type=action_type)
        
        action_shot_attempts = action_shots.count()
        action_points = action_shots.aggregate(total=Sum('points'))['total'] or 0
        action_passes_count = action_passes.count()
        action_potential_assists = action_passes.filter(potential_assist=True).count()
        action_turnovers_count = action_turnovers.count()
        action_passing_turnovers = action_passes.filter(turnover=True).count()
        
        # Format shots data
        shots_data = []
        for shot in action_shots:
            shots_data.append({
                "loc": [shot.shot_loc_x, shot.shot_loc_y],
                "points": shot.points
            })
        
        # Format passes data
        passes_data = []
        for pass_obj in action_passes:
            passes_data.append({
                "startLoc": [pass_obj.ball_start_loc_x, pass_obj.ball_start_loc_y],
                "endLoc": [pass_obj.ball_end_loc_x, pass_obj.ball_end_loc_y],
                "isCompleted": pass_obj.completed_pass,
                "isPotentialAssist": pass_obj.potential_assist,
                "isTurnover": pass_obj.turnover
            })
        
        # Format turnovers data
        turnovers_data = []
        for turnover in action_turnovers:
            turnovers_data.append({
                "loc": [turnover.tov_loc_x, turnover.tov_loc_y]
            })
        
        return {
            "totalShotAttempts": action_shot_attempts,
            "totalPoints": action_points,
            "totalPasses": action_passes_count,
            "totalPotentialAssists": action_potential_assists,
            "totalTurnovers": action_turnovers_count,
            "totalPassingTurnovers": action_passing_turnovers,
            "shots": shots_data,
            "passes": passes_data,
            "turnovers": turnovers_data
        }
    
    # Build response
    response = {
        "name": player.name,
        "playerID": player.id,
        "totalShotAttempts": total_shot_attempts,
        "totalPoints": total_points,
        "totalPasses": total_passes,
        "totalPotentialAssists": total_potential_assists,
        "totalTurnovers": total_turnovers,
        "totalPassingTurnovers": total_passing_turnovers,
        "pickAndRollCount": pick_and_roll_count,
        "isolationCount": isolation_count,
        "postUpCount": post_up_count,
        "offBallScreenCount": off_ball_screen_count,
        "pickAndRoll": get_action_stats('pickAndRoll'),
        "isolation": get_action_stats('isolation'),
        "postUp": get_action_stats('postUp'),
        "offBallScreen": get_action_stats('offBallScreen')
    }
    
    return response


def get_ranks(player_id: str, player_summary: dict):
    """Calculate player's rank for each statistic against all players - optimized version"""
    from django.db.models import Count
    
    player_id = int(player_id)
    
    # Calculate rankings for each statistic
    def calculate_rank(player_value, all_values, reverse=True):
        """Calculate rank for a given value (higher is better by default)"""
        sorted_values = sorted(all_values, reverse=reverse)
        try:
            rank = sorted_values.index(player_value) + 1
            return rank
        except ValueError:
            return len(sorted_values)  # If value not found, assign last rank
    
    # Optimize: Use database aggregation instead of multiple queries
    # Get all player statistics in a single query
    player_stats = models.Shot.objects.values('player_id').annotate(
        shot_count=Count('id'),
        total_points=Sum('points'),
        pick_and_roll_count=Count('id', filter=Q(action_type='pickAndRoll')),
        isolation_count=Count('id', filter=Q(action_type='isolation')),
        post_up_count=Count('id', filter=Q(action_type='postUp')),
        off_ball_screen_count=Count('id', filter=Q(action_type='offBallScreen'))
    )
    
    # Get pass statistics
    pass_stats = models.Pass.objects.values('player_id').annotate(
        pass_count=Count('id'),
        potential_assist_count=Count('id', filter=Q(potential_assist=True)),
        passing_turnover_count=Count('id', filter=Q(turnover=True))
    )
    
    # Get turnover statistics
    turnover_stats = models.Turnover.objects.values('player_id').annotate(
        turnover_count=Count('id')
    )
    
    # Extract values for ranking
    all_shot_attempts = [s['shot_count'] for s in player_stats]
    all_points = [s['total_points'] or 0 for s in player_stats]
    all_pick_and_roll_counts = [s['pick_and_roll_count'] for s in player_stats]
    all_isolation_counts = [s['isolation_count'] for s in player_stats]
    all_post_up_counts = [s['post_up_count'] for s in player_stats]
    all_off_ball_screen_counts = [s['off_ball_screen_count'] for s in player_stats]
    
    all_passes = [p['pass_count'] for p in pass_stats]
    all_potential_assists = [p['potential_assist_count'] for p in pass_stats]
    all_passing_turnovers = [p['passing_turnover_count'] for p in pass_stats]
    
    all_turnovers = [t['turnover_count'] for t in turnover_stats]
    
    # Calculate ranks
    ranks = {
        "totalShotAttemptsRank": calculate_rank(player_summary["totalShotAttempts"], all_shot_attempts),
        "totalPointsRank": calculate_rank(player_summary["totalPoints"], all_points),
        "totalPassesRank": calculate_rank(player_summary["totalPasses"], all_passes),
        "totalPotentialAssistsRank": calculate_rank(player_summary["totalPotentialAssists"], all_potential_assists),
        "totalTurnoversRank": calculate_rank(player_summary["totalTurnovers"], all_turnovers, reverse=False),  # Lower turnovers is better
        "totalPassingTurnoversRank": calculate_rank(player_summary["totalPassingTurnovers"], all_passing_turnovers, reverse=False),  # Lower is better
        "pickAndRollCountRank": calculate_rank(player_summary["pickAndRollCount"], all_pick_and_roll_counts),
        "isolationCountRank": calculate_rank(player_summary["isolationCount"], all_isolation_counts),
        "postUpCountRank": calculate_rank(player_summary["postUpCount"], all_post_up_counts),
        "offBallScreenCountRank": calculate_rank(player_summary["offBallScreenCount"], all_off_ball_screen_counts),
    }
    
    return ranks
