import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import EmblaCarousel, { EmblaCarouselType } from 'embla-carousel';

/** Hàng cuộn ngang: mỗi phần tử con trực tiếp là một slide. */
@Component({
  selector: 'app-carousel',
  templateUrl: './carousel.component.html',
  styleUrls: ['./carousel.component.scss'],
})
export class CarouselComponent implements AfterViewInit, OnDestroy {
  @ViewChild('viewport') viewport!: ElementRef<HTMLElement>;
  canPrev = false;
  canNext = false;
  private embla?: EmblaCarouselType;

  constructor(private zone: NgZone, private cd: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    // kéo / cuộn không cần chạy change detection
    this.zone.runOutsideAngular(() => {
      this.embla = EmblaCarousel(this.viewport.nativeElement, {
        align: 'start',
        containScroll: 'trimSnaps',
        slidesToScroll: 'auto',
      });
      this.embla.on('select', this.update).on('reInit', this.update);
      Promise.resolve().then(this.update);
    });
  }

  ngOnDestroy(): void {
    this.embla?.destroy();
    this.embla = undefined;
  }

  prev(): void {
    this.embla?.scrollPrev();
  }

  next(): void {
    this.embla?.scrollNext();
  }

  private update = (): void => {
    if (!this.embla) return;
    const canPrev = this.embla.canScrollPrev();
    const canNext = this.embla.canScrollNext();
    if (canPrev === this.canPrev && canNext === this.canNext) return;
    this.zone.run(() => {
      this.canPrev = canPrev;
      this.canNext = canNext;
      this.cd.markForCheck();
    });
  };
}
