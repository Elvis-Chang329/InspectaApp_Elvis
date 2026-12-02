import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TimeoutError } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn().mockResolvedValue({ value: null }),
    set: vi.fn().mockResolvedValue(undefined),
    remove: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController?.verify({ ignoreCancelled: true });
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('stops waiting when the login endpoint does not respond', async () => {
    vi.useFakeTimers();
    let receivedError: unknown;
    service.login('inspector@example.com', 'password').subscribe({
      error: (error: unknown) => (receivedError = error),
    });

    const request = httpTestingController.expectOne(`${environment.apiUrl}/auth/login`);
    await vi.advanceTimersByTimeAsync(10_000);

    expect(receivedError).toBeInstanceOf(TimeoutError);
    expect(request.cancelled).toBe(true);
  });
});
