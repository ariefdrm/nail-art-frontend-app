import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://api.test/api/v1'

/**
 * Answers that every admin page needs without being the subject of the test (the bell polls for
 * the unread count). A test that cares overrides them with server.use.
 */
export const server = setupServer(
  http.get(`${API}/admin/notifications/unread-count`, () =>
    HttpResponse.json({ data: { unread: 0 } }),
  ),
  // The reservation calendar asks for the forecast too; most tests do not care about it.
  http.get(`${API}/admin/forecast/busy-days`, () =>
    HttpResponse.json({
      data: {
        source: {
          model: 'poisson_dasar',
          data_type: 'dummy_disetujui_owner',
          trained_until: '2026-10-31',
        },
        days: [],
      },
    }),
  ),
)
