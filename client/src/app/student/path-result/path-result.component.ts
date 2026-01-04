import { Component, Input } from '@angular/core';
import { Topic } from '../../services/graph.service'; // Re-use our Topic type
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-path-result',
  standalone: true,
  imports: [CommonModule], // Import CommonModule for *ngIf/*ngFor
  templateUrl: './path-result.component.html',
  styleUrls: ['./path-result.component.scss'],
})
export class PathResultComponent {
  // This @Input allows the parent (path-finder) to pass the path to us
  @Input() path: Topic[] | null = null;
  @Input() isLoading: boolean = false;
  @Input() errorMessage: string | null = null;
}
