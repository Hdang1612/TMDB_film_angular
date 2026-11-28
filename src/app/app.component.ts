import { Component } from '@angular/core';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'TMDB-Angular';

  // khởi tạo sớm để áp theme đã lưu trên mọi trang
  constructor(_theme: ThemeService) {}
}
