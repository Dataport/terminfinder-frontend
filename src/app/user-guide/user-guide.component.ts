import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DOCUMENT, Location, NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { RouteTitleService } from '../shared/services/route-title.service';

interface GuideBlock {
  id: string;
  image: string;
}

interface GuideStep {
  id: string;
  image?: string;
  blocks?: GuideBlock[];
}

interface GuideSection {
  id: string;
  steps: GuideStep[];
}

@Component({
  selector: 'app-user-guide',
  imports: [
    NgOptimizedImage,
    NgTemplateOutlet,
    TranslatePipe
  ],
  templateUrl: './user-guide.component.html',
  styleUrl: './user-guide.component.scss'
})
export class UserGuideComponent implements OnInit {
  private readonly routeTitle = inject(RouteTitleService);
  private readonly document = inject(DOCUMENT);

  protected readonly location = inject(Location);
  protected readonly missingImages = signal(new Set<string>());
  protected readonly sections: GuideSection[] = [
    {
      id: 'create',
      steps: [
        { id: 'home', image: 'home.png' },
        { id: 'details', image: 'create.png' },
        {
          id: 'dates',
          blocks: [
            { id: 'dateOnly', image: 'dates-date.png' },
            { id: 'times', image: 'dates-times.png' },
            { id: 'multiDay', image: 'dates-multiday.png' },
            { id: 'multiDayTimes', image: 'dates-multiday-times.png' },
            { id: 'multiple', image: 'dates.png' }
          ]
        },
        { id: 'copy', image: 'dates-copy.png' },
        { id: 'settings', image: 'settings.png' },
        { id: 'overview', image: 'overview.png' },
        { id: 'links', image: 'links.png' }
      ]
    },
    {
      id: 'participate',
      steps: [
        { id: 'password', image: 'password.png' },
        { id: 'overview', image: 'poll.png' },
        { id: 'answer', image: 'poll-participant.png' },
        { id: 'change' },
        { id: 'export' }
      ]
    },
    {
      id: 'manage',
      steps: [
        { id: 'dashboard', image: 'admin-dashboard.png' },
        { id: 'edit' },
        { id: 'dates' },
        { id: 'pause' }
      ]
    },
    {
      id: 'general',
      steps: [{ id: 'navigation' }]
    },
    {
      id: 'deletion',
      steps: [{ id: 'auto' }]
    }
  ];

  ngOnInit(): void {
    this.routeTitle.setTitle('userGuide.header');
  }

  protected scrollTo(sectionId: string, stepId?: string): void {
    const heading = this.document.getElementById('user-guide-' + sectionId + (stepId ? '-' + stepId : ''));
    heading?.scrollIntoView({ behavior: 'smooth' });
    heading?.focus({ preventScroll: true });
  }

  protected onImageError(image: string): void {
    this.missingImages.update((images) => new Set(images).add(image));
  }
}
