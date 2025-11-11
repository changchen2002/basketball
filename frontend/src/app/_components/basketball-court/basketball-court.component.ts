import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { Shot, Pass, Turnover, ActionType, ACTION_TYPE_LABELS } from '../../_models/player-summary.interface';

@Component({
  selector: 'app-basketball-court',
  templateUrl: './basketball-court.component.html',
  styleUrls: ['./basketball-court.component.scss']
})
export class BasketballCourtComponent implements OnInit, OnChanges {
  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  
  @Input() shots: Shot[] = [];
  @Input() passes: Pass[] = [];
  @Input() turnovers: Turnover[] = [];
  @Input() actionType: ActionType = 'pickAndRoll';
  @Input() showShots: boolean = true;
  @Input() showPasses: boolean = true;
  @Input() showTurnovers: boolean = true;

  private ctx: CanvasRenderingContext2D | null = null;
  private canvasWidth = 800;
  private canvasHeight = 600;

  // Court dimensions and scaling
  private courtCenterX = 400;
  private courtCenterY = 300;
  private courtWidth = 500;
  private courtHeight = 500;
  
  // Based on actual data analysis across multiple players, coordinate ranges are:
  // X: -11.43 to +19.85 feet, Y: -0.01 to +31.49 feet
  private dataRangeX = 31.28; // Total X range: 19.85 - (-11.43) = 31.28 feet
  private dataRangeY = 31.5;  // Total Y range: 31.49 - (-0.01) = 31.5 feet
  private dataMinX = -11.43;  // Minimum X coordinate
  private dataMinY = -0.01;   // Minimum Y coordinate
  
  // Scale factors to convert data coordinates to pixels
  private scaleX = this.courtWidth / this.dataRangeX;  // pixels per foot horizontally
  private scaleY = this.courtHeight / this.dataRangeY; // pixels per foot vertically
  actionTypeLabels = ACTION_TYPE_LABELS;

  ngOnInit(): void {
    this.initializeCanvas();
    this.calculateDataBounds();
    this.drawCourt();
    this.drawPlayerData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.ctx) {
      this.calculateDataBounds();
      this.drawCourt();
      this.drawPlayerData();
    }
  }

  private calculateDataBounds(): void {
    // Calculate bounds from current data
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    // Check shots
    this.shots.forEach(shot => {
      const [x, y] = shot.loc;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });

    // Check passes
    this.passes.forEach(pass => {
      const [startX, startY] = pass.startLoc;
      const [endX, endY] = pass.endLoc;
      minX = Math.min(minX, startX, endX);
      maxX = Math.max(maxX, startX, endX);
      minY = Math.min(minY, startY, endY);
      maxY = Math.max(maxY, startY, endY);
    });

    // Check turnovers
    this.turnovers.forEach(turnover => {
      const [x, y] = turnover.loc;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });

    // If no data, use default bounds
    if (minX === Infinity) {
      minX = -11.43;
      maxX = 19.85;
      minY = -0.01;
      maxY = 31.49;
    }

    // Add some padding
    const paddingX = (maxX - minX) * 0.1;
    const paddingY = (maxY - minY) * 0.1;
    
    this.dataMinX = minX - paddingX;
    this.dataMinY = minY - paddingY;
    this.dataRangeX = (maxX - minX) + (2 * paddingX);
    this.dataRangeY = (maxY - minY) + (2 * paddingY);

    // Update scale factors
    this.scaleX = this.courtWidth / this.dataRangeX;
    this.scaleY = this.courtHeight / this.dataRangeY;
  }

  private initializeCanvas(): void {
    const canvasElement = this.canvas.nativeElement;
    this.ctx = canvasElement.getContext('2d');
    if (this.ctx) {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 2;
    }
  }

  private drawCourt(): void {
    if (!this.ctx) return;

    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
    
    // Set rectangle styles
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;

    // Draw main court border
    this.ctx.strokeRect(150, 50, 500, 500);

    // Draw bottom semicircles (3-point line)
    this.drawSemicircle(400, 50, 80, false);
    this.drawSemicircle(400, 50, 25, false);

    // Draw court lines
    this.drawLine(150, 250, 200, 250);
    this.drawLine(600, 250, 650, 250);
    this.drawLine(200, 400, 200, 550, 'black');
    this.drawLine(600, 400, 600, 550, 'black');
    this.drawLine(300, 550, 300, 540, 'black');
    this.drawLine(500, 550, 500, 540, 'black');

    // Draw 3-point sectors
    this.drawSector(400, 500, 223.6, (Math.PI/180)*(-26.57), (Math.PI/180)*(-153.43), false, true);
    this.drawSector(400, 370, 50, (Math.PI/180)*0, (Math.PI/180)*180, false, true);
    this.drawSector(400, 370, 50, (Math.PI/180)*0, (Math.PI/180)*180, true, false);
    this.drawSector(400, 500, 40, (Math.PI/180)*0, (Math.PI/180)*180, false, true);

    // Draw free throw lines
    this.drawLine(360, 500, 360, 510, "black", 1);
    this.drawLine(440, 500, 440, 510, "black", 1);
    this.drawLine(365, 510, 435, 510, "black");

    // Draw key area
    this.ctx.strokeRect(340, 370, 120, 180);
    this.drawLine(350, 550, 350, 370, "black");
    this.drawLine(450, 550, 450, 370, "black");

    // Left free throw line dashes
    this.drawLine(340, 480, 335, 480, "black");
    this.drawLine(340, 470, 335, 470, "black");
    this.drawLine(340, 445, 335, 445, "black");
    this.drawLine(340, 410, 335, 410, "black");

    // Right free throw line dashes
    this.drawLine(460, 480, 465, 480, "black");
    this.drawLine(460, 470, 465, 470, "black");
    this.drawLine(460, 445, 465, 445, "black");
    this.drawLine(460, 410, 465, 410, "black");

    // Draw center lines
    this.drawDashedLine(400, 50, 400, 550);
    this.drawDashedLine(150, 500, 650, 500);

    // Draw center circle
    this.drawSector(400, 500, 5, (Math.PI/180)*0, (Math.PI/180)*360, false, true, "black");
  }

  private drawPlayerData(): void {
    if (!this.ctx) return;

    // Draw shots
    if (this.showShots) {
      this.shots.forEach(shot => {
        this.drawShot(shot);
      });
    }

    // Draw passes
    if (this.showPasses) {
      this.passes.forEach(pass => {
        this.drawPass(pass);
      });
    }

    // Draw turnovers
    if (this.showTurnovers) {
      this.turnovers.forEach(turnover => {
        this.drawTurnover(turnover);
      });
    }
  }

  private drawShot(shot: Shot): void {
    if (!this.ctx) return;

    const [x, y] = shot.loc;
    // Convert data coordinates to canvas coordinates
    // X: map from data range to canvas range, centered
    const canvasX = 150 + ((x - this.dataMinX) / this.dataRangeX) * this.courtWidth;
    // Y: map from data range to canvas range, but flip Y axis (court is drawn from top)
    const canvasY = 50 + ((y - this.dataMinY) / this.dataRangeY) * this.courtHeight;

    // Draw shot point
    this.ctx.beginPath();
    this.ctx.arc(canvasX, canvasY, 4, 0, 2 * Math.PI);
    
    // Color based on points
    if (shot.points === 3) {
      this.ctx.fillStyle = '#FF6B6B'; // Red for 3-pointers
    } else if (shot.points === 2) {
      this.ctx.fillStyle = '#4ECDC4'; // Teal for 2-pointers
    } else {
      this.ctx.fillStyle = '#95A5A6'; // Gray for misses
    }
    
    this.ctx.fill();
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Add points text
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '10px Arial';
    this.ctx.fillText(shot.points.toString(), canvasX + 6, canvasY - 6);
  }

  private drawPass(pass: Pass): void {
    if (!this.ctx) return;

    const [startX, startY] = pass.startLoc;
    const [endX, endY] = pass.endLoc;
    
    // Convert data coordinates to canvas coordinates
    const canvasStartX = 150 + ((startX - this.dataMinX) / this.dataRangeX) * this.courtWidth;
    const canvasStartY = 50 + ((startY - this.dataMinY) / this.dataRangeY) * this.courtHeight;
    const canvasEndX = 150 + ((endX - this.dataMinX) / this.dataRangeX) * this.courtWidth;
    const canvasEndY = 50 + ((endY - this.dataMinY) / this.dataRangeY) * this.courtHeight;

    // Set line style based on pass type
    if (pass.isTurnover) {
      this.ctx.strokeStyle = '#E74C3C'; // Red for turnovers
      this.ctx.setLineDash([5, 5]);
    } else if (pass.isPotentialAssist) {
      this.ctx.strokeStyle = '#F39C12'; // Orange for potential assists
      this.ctx.setLineDash([]);
    } else {
      this.ctx.strokeStyle = '#3498DB'; // Blue for regular passes
      this.ctx.setLineDash([]);
    }

    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(canvasStartX, canvasStartY);
    this.ctx.lineTo(canvasEndX, canvasEndY);
    this.ctx.stroke();

    // Draw arrow head
    this.drawArrowHead(canvasStartX, canvasStartY, canvasEndX, canvasEndY);
    
    // Reset line dash
    this.ctx.setLineDash([]);
  }

  private drawTurnover(turnover: Turnover): void {
    if (!this.ctx) return;

    const [x, y] = turnover.loc;
    // Convert data coordinates to canvas coordinates
    const canvasX = 150 + ((x - this.dataMinX) / this.dataRangeX) * this.courtWidth;
    const canvasY = 50 + ((y - this.dataMinY) / this.dataRangeY) * this.courtHeight;

    // Draw turnover as an X
    this.ctx.strokeStyle = '#E74C3C';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(canvasX - 6, canvasY - 6);
    this.ctx.lineTo(canvasX + 6, canvasY + 6);
    this.ctx.moveTo(canvasX + 6, canvasY - 6);
    this.ctx.lineTo(canvasX - 6, canvasY + 6);
    this.ctx.stroke();
  }

  private drawArrowHead(startX: number, startY: number, endX: number, endY: number): void {
    if (!this.ctx) return;

    const angle = Math.atan2(endY - startY, endX - startX);
    const arrowLength = 8;
    const arrowAngle = Math.PI / 6;

    const arrowX1 = endX - arrowLength * Math.cos(angle - arrowAngle);
    const arrowY1 = endY - arrowLength * Math.sin(angle - arrowAngle);
    const arrowX2 = endX - arrowLength * Math.cos(angle + arrowAngle);
    const arrowY2 = endY - arrowLength * Math.sin(angle + arrowAngle);

    this.ctx.beginPath();
    this.ctx.moveTo(endX, endY);
    this.ctx.lineTo(arrowX1, arrowY1);
    this.ctx.moveTo(endX, endY);
    this.ctx.lineTo(arrowX2, arrowY2);
    this.ctx.stroke();
  }

  private drawLine(startX: number, startY: number, endX: number, endY: number, color: string = 'black', lineWidth: number = 2): void {
    if (!this.ctx) return;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.beginPath();
    this.ctx.moveTo(startX, startY);
    this.ctx.lineTo(endX, endY);
    this.ctx.stroke();
  }

  private drawSemicircle(centerX: number, centerY: number, radius: number, clockwise: boolean): void {
    if (!this.ctx) return;

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI, clockwise);
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  private drawSector(centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number, dashed: boolean, clockwise: boolean, fillColor?: string): void {
    if (!this.ctx) return;

    this.ctx.beginPath();
    this.ctx.moveTo(centerX, centerY);
    this.ctx.arc(centerX, centerY, radius, startAngle, endAngle, clockwise);
    this.ctx.closePath();

    if (dashed) {
      this.ctx.setLineDash([10, 5]);
    }

    if (fillColor) {
      this.ctx.fillStyle = fillColor;
      this.ctx.fill();
    }

    this.ctx.strokeStyle = 'black';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  private drawDashedLine(startX: number, startY: number, endX: number, endY: number): void {
    if (!this.ctx) return;

    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = 'green';
    this.ctx.setLineDash([10, 10]);
    this.ctx.beginPath();
    this.ctx.moveTo(startX, startY);
    this.ctx.lineTo(endX, endY);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }
}
