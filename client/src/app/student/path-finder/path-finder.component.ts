import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  PathService,
  Instructor,
  PathRequest,
} from '../../services/path.service';
import { Topic, GraphData } from '../../services/graph.service';
import { PathResultComponent } from '../path-result/path-result.component';
import { Observable, tap, EMPTY } from 'rxjs'; // <-- Note EMPTY import
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-path-finder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PathResultComponent, RouterLink],
  templateUrl: './path-finder.component.html',
  styleUrls: ['./path-finder.component.scss'],
})
export class PathFinderComponent implements OnInit {
  // --- Injections ---
  private pathService = inject(PathService);
  private fb = inject(FormBuilder);

  // --- State ---
  public instructors$: Observable<Instructor[]> = EMPTY;
  public topics: Topic[] = []; // <-- CORRECT DECLARATION: Public and initialized
  public pathForm: FormGroup;

  public generatedPath: Topic[] | null = null;
  public isLoading = false;
  public errorMessage: string | null = null;

  constructor() {
    this.pathForm = this.fb.group({
      instructorId: ['', [Validators.required]],
      goalTopic: [{ value: '', disabled: true }, [Validators.required]],
      knownTopics: this.fb.array([]), // We will populate this dynamically
    });
  }

  ngOnInit(): void {
    this.instructors$ = this.pathService.getInstructors();
  }

  // --- Form Controls ---
  get knownTopicsArray(): FormArray {
    return this.pathForm.get('knownTopics') as FormArray;
  }

  // --- Event Handlers ---

  // Step 1: When user selects an instructor, fetch their topics
  onInstructorSelect(event: Event): void {
    const instructorId = (event.target as HTMLSelectElement).value;
    if (!instructorId) {
      this.topics = [];
      this.pathForm.get('goalTopic')?.disable();
      return;
    }

    this.pathService.getTopicsForInstructor(instructorId).subscribe((data) => {
      this.topics = data.nodes;
      this.pathForm.get('goalTopic')?.enable();
      this.buildKnownTopicsCheckboxes();
    });
  }

  // Step 2: Build the list of checkboxes (FIX: Added type 'Topic')
  buildKnownTopicsCheckboxes(): void {
    this.knownTopicsArray.clear();
    this.topics.forEach((topic: Topic) => {
      // <-- TS7006 FIXED
      this.knownTopicsArray.push(new FormControl(false));
    });
  }

  // Step 3: User submits the form
  onSubmit(): void {
    if (this.pathForm.invalid) {
      this.errorMessage = 'Please fill out all fields.';
      return;
    }

    this.isLoading = true;
    this.generatedPath = null;
    this.errorMessage = null;

    // 1. Get the raw form value
    const formValue = this.pathForm.value;

    // 2. Map the checkbox array to an array of Topic IDs (FIX: Added types to filter/map)
    const selectedKnownTopicIds: string[] = this.topics
      .filter((topic: Topic, index: number) => formValue.knownTopics[index]) // <-- TS7006 FIXED
      .map((topic: Topic) => topic.id); // <-- TS7006 FIXED

    // 3. Build the final request object for our API
    const request: PathRequest = {
      instructorId: formValue.instructorId,
      goalTopic: formValue.goalTopic,
      knownTopics: selectedKnownTopicIds,
    };

    // 4. Call the API
    this.pathService.generatePath(request).subscribe({
      next: (path) => {
        this.generatedPath = path;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Path generation failed:', err);
        this.errorMessage = err.error?.message || 'Could not generate a path.';
        this.isLoading = false;
      },
    });
  }
}
