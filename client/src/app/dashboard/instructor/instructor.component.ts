import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { GraphService, GraphData, Topic } from '../../services/graph.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { GraphDisplayComponent } from '../graph-display/graph-display.component';

@Component({
  selector: 'app-instructor',
  standalone: true,
  imports: [CommonModule, GraphDisplayComponent, ReactiveFormsModule],
  templateUrl: './instructor.component.html',
  styleUrls: ['./instructor.component.scss'],
})
export class InstructorComponent implements OnInit {
  // Inject services
  private graphService = inject(GraphService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // Component State
  public graphData: GraphData | null = null;
  public errorMessage: string | null = null;
  public topicForm: FormGroup;
  public edgeForm: FormGroup; // <-- NEW

  constructor() {
    // Initialize the topic form
    this.topicForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      resources_url: [''],
    });

    // Initialize the edge form
    this.edgeForm = this.fb.group({
      source_topic_id: ['', [Validators.required]],
      target_topic_id: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadGraph();
  }

  loadGraph() {
    this.graphService.getGraph().subscribe({
      next: (data) => {
        this.graphData = data;
        this.errorMessage = null;
        console.log('Graph data loaded:', data);
      },
      error: (err) => {
        console.error('Failed to load graph:', err);
        this.errorMessage =
          'Failed to load graph data. Please try logging out and back in.';
      },
    });
  }

  // --- Topic Management ---

  onTopicSubmit() {
    if (this.topicForm.invalid) {
      return;
    }
    this.errorMessage = null;

    this.graphService.createTopic(this.topicForm.value).subscribe({
      next: (newTopic) => {
        console.log('Topic created:', newTopic);
        this.topicForm.reset(); // Clear the form
        this.loadGraph(); // REFRESH the graph
      },
      error: (err) => {
        console.error('Failed to create topic:', err);
        this.errorMessage = err.error?.message || 'Failed to create topic.';
      },
    });
  }

  onTopicDelete(topicId: string) {
    if (
      !confirm(
        'Are you sure you want to delete this topic? This will also delete all prerequisites connected to it.'
      )
    ) {
      return;
    }
    this.errorMessage = null;

    this.graphService.deleteTopic(topicId).subscribe({
      next: (response) => {
        console.log('Topic deleted:', response);
        this.loadGraph(); // REFRESH the graph
      },
      error: (err) => {
        console.error('Failed to delete topic:', err);
        this.errorMessage = err.error?.message || 'Failed to delete topic.';
      },
    });
  }

  // --- Edge Management ---

  onEdgeSubmit() {
    if (this.edgeForm.invalid) {
      return;
    }
    this.errorMessage = null;
    const { source_topic_id, target_topic_id } = this.edgeForm.value;

    if (source_topic_id === target_topic_id) {
      this.errorMessage = 'A topic cannot be a prerequisite of itself.';
      return;
    }

    this.graphService
      .createEdge({ source_topic_id, target_topic_id })
      .subscribe({
        next: (newEdge) => {
          console.log('Edge created:', newEdge);
          this.edgeForm.reset();
          this.loadGraph(); // REFRESH the graph
        },
        error: (err) => {
          console.error('Failed to create edge:', err);
          this.errorMessage = err.error?.message || 'Failed to create edge.';
        },
      });
  }

  onEdgeDelete(edgeId: string) {
    if (!confirm('Are you sure you want to delete this prerequisite link?')) {
      return;
    }
    this.errorMessage = null;

    this.graphService.deleteEdge(edgeId).subscribe({
      next: (response) => {
        console.log('Edge deleted:', response);
        this.loadGraph(); // REFRESH the graph
      },
      error: (err) => {
        console.error('Failed to delete edge:', err);
        this.errorMessage = err.error?.message || 'Failed to delete edge.';
      },
    });
  }

  // --- Helper Function ---

  getTopicTitle(topicId: string): string {
    if (!this.graphData?.nodes) {
      return '...';
    }
    const topic = this.graphData.nodes.find((n) => n.id === topicId);
    return topic ? topic.title : 'Unknown Topic';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
