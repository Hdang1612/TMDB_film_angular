import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
  isScrollingDown = false;
  lastScrollTop = 0;
  userData: { username: string } | null = null;
  isSearchOpen = false;
  searchQuery = '';
  openMenus: string[] = [];
  isSidebarOpen: boolean = false;
  @ViewChild('searchBtn') searchBtn!: ElementRef;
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

    this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
  }
  @HostListener('document:click', ['$event'])
  clickOutsideSearch(event: MouseEvent) {
    if (
      this.isSearchOpen &&
      this.searchBtn.nativeElement &&
      !this.searchBtn.nativeElement.contains(event.target)
    )
      this.isSearchOpen = false;
  }
  constructor(private router: Router, private eRef: ElementRef) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isSidebarOpen) {
          this.isSidebarOpen = false;
          document.body.classList.remove('no-scroll');
        }
      });
  }

  ngOnInit(): void {
    const stored = localStorage.getItem('userProfile');
    if (stored) {
      this.userData = JSON.parse(stored);
    }
  }
  toggleSearch() {
    this.isSearchOpen = !this.isSearchOpen;
  }
  onSearch() {
    console.log('searchhhh', this.searchQuery);
    if (!this.searchQuery.trim()) return;
    this.isSearchOpen = false;
    this.router.navigate(['/search'], {
      queryParams: { query: this.searchQuery.trim() },
    });
  }
  toggleMenu(menu: string) {
    if (this.openMenus.includes(menu)) {
      this.openMenus = this.openMenus.filter((m) => m !== menu);
    } else {
      this.openMenus.push(menu);
    }
    console.log('toggle', this.openMenus);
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
