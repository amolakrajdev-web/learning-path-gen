import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GraphData } from '../../services/graph.service';
import { DataSet } from 'vis-data/peer';
import { Network } from 'vis-network/peer';
import type { Node, Edge, Options } from 'vis-network'; // Import Options type

@Component({
  selector: 'app-graph-display',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './graph-display.component.html',
  styleUrls: ['./graph-display.component.scss'],
})
export class GraphDisplayComponent implements OnChanges, AfterViewInit {
  @Input() graphData: GraphData | null = null;
  @ViewChild('graphContainer') graphContainer!: ElementRef;

  private network: Network | null = null;
  private nodes = new DataSet<Node>();
  private edges = new DataSet<Edge>();

  // These are the hardcoded hex codes from your styles.scss
  private colors = {
    text: '#f0f4f8',
    secondary: '#a0a0b0',
    accent: '#db2777', // Neon Pink
    purple: '#8b5cf6', // Deep Purple
    nodeBG: '#1e192d', // Dark Purple
    nodeBorder: '#db2777',
    edge: 'rgba(255, 255, 255, 0.1)',
    glow: 'rgba(219, 39, 119, 0.7)',
  };

  constructor() {}

  ngAfterViewInit(): void {
    this.drawGraph();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['graphData'] && this.graphData && this.network) {
      this.updateGraphData();
    }
  }

  private drawGraph(): void {
    if (this.network) {
      return;
    }

    const container = this.graphContainer.nativeElement;

    // --- "MILLION DOLLAR" GRAPH OPTIONS (FIXED) ---
    // We are now using hardcoded hex codes, not CSS variables.
    const options: Options = {
      layout: {
        hierarchical: {
          direction: 'UD',
          sortMethod: 'directed',
          levelSeparation: 150,
          nodeSpacing: 150,
        },
      },
      physics: {
        enabled: true,
      },
      nodes: {
        shape: 'box',
        // --- TEXT READABILITY FIX ---
        font: {
          color: this.colors.text, // BRIGHT WHITE
          face: 'Inter',
          size: 16, // Bigger
          strokeWidth: 0,
        },
        // --- NODE COLOR/GLOW FIX ---
        color: {
          border: this.colors.nodeBorder, // NEON PINK
          background: this.colors.nodeBG, // SOLID DARK PURPLE
          highlight: {
            border: this.colors.accent,
            background: '#3a3152',
          },
          hover: {
            border: this.colors.accent,
            background: '#3a3152',
          },
        },
        borderWidth: 2,
        shadow: {
          enabled: true,
          color: this.colors.glow, // NEON GLOW
          size: 30, // Bigger glow
          x: 0,
          y: 0,
        },
        margin: {
          top: 15,
          right: 25,
          bottom: 15,
          left: 25,
        },
        shapeProperties: {
          borderRadius: 12, // More rounded ("capsule")
        },
      },
      edges: {
        arrows: 'to',
        color: {
          color: this.colors.edge, // Faint, glassy line
          highlight: this.colors.accent,
          hover: this.colors.secondary,
        },
        // --- FLUID ARROW ANIMATION ---
        smooth: {
          enabled: true,
          type: 'cubicBezier',
          forceDirection: 'vertical',
          roundness: 0.9,
        },
      },
      interaction: {
        hover: true, // Enable hover effects
        dragNodes: true,
        dragView: true,
        zoomView: true,
      },
    };
    // --- END OF THEMED OPTIONS ---

    this.network = new Network(
      container,
      { nodes: this.nodes, edges: this.edges },
      options
    );

    // Add micro-animations
    this.network.on('hoverNode', () => {
      container.style.cursor = 'pointer';
    });
    this.network.on('blurNode', () => {
      container.style.cursor = 'default';
    });
    this.network.on('hoverEdge', () => {
      container.style.cursor = 'pointer';
    });
    this.network.on('blurEdge', () => {
      container.style.cursor = 'default';
    });

    if (this.graphData) {
      this.updateGraphData();
    }
  }

  private updateGraphData(): void {
    if (!this.graphData || !this.network) {
      return;
    }

    const visNodes = this.graphData.nodes.map((topic) => ({
      id: topic.id,
      label: topic.title,
    }));
    this.nodes.clear();
    this.nodes.add(visNodes);

    const visEdges = this.graphData.edges.map((edge) => ({
      id: edge.id,
      from: edge.source_topic_id,
      to: edge.target_topic_id,
    }));
    this.edges.clear();
    this.edges.add(visEdges);

    this.network.fit();
  }
}
