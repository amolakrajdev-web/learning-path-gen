import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PathResultComponent } from './path-result.component';

describe('PathResultComponent', () => {
  let component: PathResultComponent;
  let fixture: ComponentFixture<PathResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PathResultComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PathResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
