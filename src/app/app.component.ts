import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'FrondEnd_Salud';
  isAdminRoute = false;

  constructor(private router: Router) {}

  ngOnInit() {
    // 🔍 Detectar cuando cambia la ruta
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      // 👑 Verificar si estamos en una ruta de admin
      const navEndEvent = event as NavigationEnd;
      this.isAdminRoute = navEndEvent.url.startsWith('/admin');
    });
  }
}
