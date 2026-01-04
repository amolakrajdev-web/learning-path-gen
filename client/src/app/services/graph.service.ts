import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Define types for our data
export interface Topic {
  id: string;
  title: string;
  description: string;
  resources_url: string;
  instructor_id: string;
  created_at: string;
}

export interface Edge {
  id: string;
  source_topic_id: string;
  target_topic_id: string;
  instructor_id: string;
}

export interface GraphData {
  nodes: Topic[];
  edges: Edge[];
}

@Injectable({
  providedIn: 'root',
})
export class GraphService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // --- GET ---
  getGraph(): Observable<GraphData> {
    return this.http.get<GraphData>(`${this.apiUrl}/graph`);
  }

  // --- CREATE ---
  createTopic(data: {
    title: string;
    description: string;
    resources_url: string;
  }): Observable<Topic> {
    return this.http.post<Topic>(`${this.apiUrl}/topics`, data);
  }

  // --- NEW: CREATE EDGE ---
  createEdge(data: {
    source_topic_id: string;
    target_topic_id: string;
  }): Observable<Edge> {
    return this.http.post<Edge>(`${this.apiUrl}/edges`, data);
  }

  // --- DELETE ---
  deleteTopic(topicId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/topics/${topicId}`);
  }

  // --- NEW: DELETE EDGE ---
  deleteEdge(edgeId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/edges/${edgeId}`);
  }
}
