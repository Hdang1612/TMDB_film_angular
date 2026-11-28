import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SectionModel } from '../../../core/model/section';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-page-section',
  templateUrl: './page-section.component.html',
  styleUrls: ['./page-section.component.scss'],
})
export class PageSectionComponent implements OnInit {
  @Output() btnClick = new EventEmitter<string>();
  @Input() sectionType: 'movie' | 'tv' = 'movie';
  @Input() section: SectionModel = {
    key: '',
    title: '',
    btnGroup: [],
    dataType: '',
    data: [],
    subNav: '',
    subUrl: '',
  };
  id: string = '';
  noDataTextMap: { [key: string]: string } = {
    social: 'No reviews',
    media: 'No videos',
    movie: 'No movies',
    season: 'No Seasons',
  };

  constructor(private route: ActivatedRoute) {}
  onClickBtn(index: number) {
    this.section.activeIndex = index;
    this.btnClick.emit(this.section.btnGroup[index].value);
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.id = params.get('id') ?? '';
    });
  }
}
