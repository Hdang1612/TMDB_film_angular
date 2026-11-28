import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  AfterViewInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import { environment } from 'src/environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-trailer-modal',
  templateUrl: './trailer-modal.component.html',
  styleUrls: ['./trailer-modal.component.scss'],
})
export class TrailerModalComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @Input() isTrailerModalOpen: boolean = false;
  @Input() trailerKey!: string;
  @Output() close = new EventEmitter<void>();

  videoUrl: SafeResourceUrl | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private host: ElementRef<HTMLElement>
  ) {}

  // position: fixed bị lệch nếu nằm trong phần tử có transform
  ngAfterViewInit(): void {
    document.body.appendChild(this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.host.nativeElement.remove();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trailerKey'] && this.trailerKey) {
      const unsafeUrl = `${environment.baseUrlTrailer}${this.trailerKey}`;
      this.videoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(unsafeUrl);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isTrailerModalOpen) this.onClose();
  }

  onClose(): void {
    this.close.emit();
  }
}
