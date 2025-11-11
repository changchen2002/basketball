# -*- coding: utf-8 -*-
"""Contains models related to stats"""
from django.db import models


class Team(models.Model):
    id = models.IntegerField(primary_key=True)
    name = models.CharField(max_length=100)
    
    class Meta:
        db_table = 'app_team'


class Game(models.Model):
    id = models.IntegerField(primary_key=True)
    date = models.DateField()
    
    class Meta:
        db_table = 'app_game'


class Player(models.Model):
    id = models.IntegerField(primary_key=True)
    name = models.CharField(max_length=100)
    team = models.ForeignKey(Team, on_delete=models.CASCADE, db_column='team_id')
    
    class Meta:
        db_table = 'app_player'


class Shot(models.Model):
    ACTION_TYPES = [
        ('pickAndRoll', 'Pick & Roll'),
        ('isolation', 'Isolation'),
        ('postUp', 'Post-up'),
        ('offBallScreen', 'Off-Ball Screen'),
    ]
    
    id = models.IntegerField(primary_key=True)
    player = models.ForeignKey(Player, on_delete=models.CASCADE, db_column='player_id')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id')
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    points = models.IntegerField()
    shooting_foul_drawn = models.BooleanField(default=False)
    shot_loc_x = models.FloatField()
    shot_loc_y = models.FloatField()
    
    class Meta:
        db_table = 'app_shot'


class Pass(models.Model):
    ACTION_TYPES = [
        ('pickAndRoll', 'Pick & Roll'),
        ('isolation', 'Isolation'),
        ('postUp', 'Post-up'),
        ('offBallScreen', 'Off-Ball Screen'),
    ]
    
    id = models.IntegerField(primary_key=True)
    player = models.ForeignKey(Player, on_delete=models.CASCADE, db_column='player_id')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id')
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    completed_pass = models.BooleanField()
    potential_assist = models.BooleanField()
    turnover = models.BooleanField()
    ball_start_loc_x = models.FloatField()
    ball_start_loc_y = models.FloatField()
    ball_end_loc_x = models.FloatField()
    ball_end_loc_y = models.FloatField()
    
    class Meta:
        db_table = 'app_pass'


class Turnover(models.Model):
    ACTION_TYPES = [
        ('pickAndRoll', 'Pick & Roll'),
        ('isolation', 'Isolation'),
        ('postUp', 'Post-up'),
        ('offBallScreen', 'Off-Ball Screen'),
    ]
    
    id = models.IntegerField(primary_key=True)
    player = models.ForeignKey(Player, on_delete=models.CASCADE, db_column='player_id')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id')
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    tov_loc_x = models.FloatField()
    tov_loc_y = models.FloatField()
    
    class Meta:
        db_table = 'app_turnover'
