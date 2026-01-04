import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Topic, GraphData } from './graph.service'; // We can re-use these types

// Define new types
export interface Instructor {
  id: string;
  email: string; // We'll use this as the name
}

export interface PathRequest {
  instructorId: string;
  knownTopics: string[]; // Array of topic IDs
  goalTopic: string; // A single topic ID
}

@Injectable({
  providedIn: 'root',
})
export class PathService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // GET /api/auth/instructors
  getInstructors(): Observable<Instructor[]> {
    return this.http.get<Instructor[]>(`${this.apiUrl}/auth/instructors`);
  }

  // GET /api/public/graph/:instructorId
  getTopicsForInstructor(instructorId: string): Observable<GraphData> {
    return this.http.get<GraphData>(
      `${this.apiUrl}/public/graph/${instructorId}`
    );
  }

  // POST /api/generate-path
  generatePath(requestData: PathRequest): Observable<Topic[]> {
    return this.http.post<Topic[]>(`${this.apiUrl}/generate-path`, requestData);
  }
}
