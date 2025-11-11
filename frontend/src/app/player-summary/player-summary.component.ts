import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewEncapsulation
} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {untilDestroyed, UntilDestroy} from '@ngneat/until-destroy';
import {PlayersService} from '../_services/players.service';
import {PlayerSummary, ActionType, ACTION_TYPE_LABELS} from '../_models/player-summary.interface';

@UntilDestroy()
@Component({
  selector: 'player-summary-component',
  templateUrl: './player-summary.component.html',
  styleUrls: ['./player-summary.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class PlayerSummaryComponent implements OnInit, OnDestroy {
  playerData: PlayerSummary | null = null;
  loading = false;
  error: string | null = null;
  selectedActionType: ActionType = 'pickAndRoll';
  actionTypes: ActionType[] = ['pickAndRoll', 'isolation', 'postUp', 'offBallScreen'];
  actionTypeLabels = ACTION_TYPE_LABELS;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected cdr: ChangeDetectorRef,
    protected playersService: PlayersService,
  ) {

  }

  ngOnInit(): void {
    // Get player ID from route params or default to 0
    const playerId = this.activatedRoute.snapshot.params['id'] || 0;
    this.loadPlayerData(Number(playerId));
  }

  loadPlayerData(playerId: number): void {
    this.loading = true;
    this.error = null;
    
    this.playersService.getPlayerSummary(playerId).pipe(untilDestroyed(this)).subscribe({
      next: (data: PlayerSummary) => {
        this.playerData = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading player data:', error);
        this.error = 'Failed to load player data';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onActionTypeChange(actionType: ActionType): void {
    this.selectedActionType = actionType;
  }

  getCurrentActionData() {
    if (!this.playerData) return null;
    
    switch (this.selectedActionType) {
      case 'pickAndRoll':
        return this.playerData.pickAndRoll;
      case 'isolation':
        return this.playerData.isolation;
      case 'postUp':
        return this.playerData.postUp;
      case 'offBallScreen':
        return this.playerData.offBallScreen;
      default:
        return null;
    }
  }

  getRankColor(rank: number): string {
    if (rank <= 3) return '#27ae60'; // Green for top 3
    if (rank <= 6) return '#f39c12'; // Orange for middle
    return '#e74c3c'; // Red for bottom
  }

  getActionCount(actionType: ActionType): number {
    if (!this.playerData) return 0;
    
    switch (actionType) {
      case 'pickAndRoll':
        return this.playerData.pickAndRollCount;
      case 'isolation':
        return this.playerData.isolationCount;
      case 'postUp':
        return this.playerData.postUpCount;
      case 'offBallScreen':
        return this.playerData.offBallScreenCount;
      default:
        return 0;
    }
  }

  ngOnDestroy() {
  }
}