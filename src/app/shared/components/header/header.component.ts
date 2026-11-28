import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SessionService } from 'src/app/core/services/session.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  private navigation?: Subscription;
  isScrollingDown = false;
  isScrolled = false;
  lastScrollTop = 0;
  openMenus: string[] = [];
  isSidebarOpen: boolean = false;
  @ViewChild('sidebar') sidebar!: ElementRef;

  movieMenu = [
    { path: '', label: 'Popular' },
    { path: 'upcoming', label: 'Upcoming' },
    { path: 'top-rated', label: 'Top Rated' },
    { path: 'now-playing', label: 'Now Playing' },
  ];

  tvShowMenu = [
    { path: '', label: 'Popular' },
    { path: 'airing-today', label: 'Airing Today' },
    { path: 'on-tv', label: 'On TV' },
    { path: 'top-rated', label: 'Top Rated' },
  ];

  peopleMenu = [{ path: '', label: 'Popular People' }];
  // smart sticky header
  @HostListener('window:scroll', [])
  onWindowScroll() {
    const currentScroll = window.scrollY || document.documentElement.scrollTop;

    if (currentScroll > this.lastScrollTop && currentScroll > 100) {
      this.isScrollingDown = true;
    } else {
      this.isScrollingDown = false;
    }

    this.isScrolled = currentScroll > 20;
    this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
  }
  constructor(private router: Router, public session: SessionService) {}

  ngOnInit(): void {
    this.onWindowScroll();
    this.session.load();
    this.navigation = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isSidebarOpen) {
          this.isSidebarOpen = false;
          document.body.classList.remove('no-scroll');
        }
      });
  }

  ngOnDestroy(): void {
    this.navigation?.unsubscribe();
    document.body.classList.remove('no-scroll');
  }

  logout(): void {
    this.session.logout();
    this.router.navigate(['/']);
  }

  toggleMenu(menu: string) {
    if (this.openMenus.includes(menu)) {
      this.openMenus = this.openMenus.filter((m) => m !== menu);
    } else {
      this.openMenus.push(menu);
    }
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    if (
      this.isSidebarOpen &&
      this.sidebar &&
      !this.sidebar.nativeElement.contains(event.target)
    ) {
      this.isSidebarOpen = false;
      document.body.classList.toggle('no-scroll', this.isSidebarOpen);
    }
  }

  toggleSideBar(e: MouseEvent) {
    e.stopPropagation();
    this.isSidebarOpen = !this.isSidebarOpen;
    document.body.classList.toggle('no-scroll', this.isSidebarOpen);
  }

  isMenuOpen(menu: string): boolean {
    return this.openMenus.includes(menu);
  }
}
