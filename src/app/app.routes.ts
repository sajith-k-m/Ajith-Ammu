import { Routes } from '@angular/router';
import { InvitationHomeComponent } from './pages/invitation-home/invitation-home.component';
import { PhotosPageComponent } from './pages/photos-page/photos-page.component';

export const routes: Routes = [
  {
    path: '',
    component: InvitationHomeComponent,
    title: 'Ajith & Ammu | Wedding Invitation — April 4, 2027'
  },
  {
    path: 'photos',
    component: PhotosPageComponent,
    title: 'Ajith & Ammu | Through The Lens — Wedding Photos'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
