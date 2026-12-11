import assert from 'node:assert/strict';

const base = 'http://localhost:3000';
const fixtureMode = process.argv.includes('--development');
let checks = 0;
function check(condition, message) {
  assert.ok(condition, message);
  checks += 1;
}
async function read(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  return { response, html: await response.text() };
}
const { html: home, response } = await read('/');
check(response.status === 200 && home.includes('class="campus-shell"'), 'Home renders the shared campus shell');
check(home.includes('Report campus issues. Follow the response.'), 'Guest purpose and participation reminder is present');
const primary = /<nav\b[^>]*aria-label="Primary"[\s\S]*?<\/nav>/.exec(home)?.[0] ?? '';
check(primary.includes('href="/auth/login"') && !primary.includes('href="/account"'), 'Guest global sign-in is direct');
check(!home.includes('class="feed-tabs"'), 'Redundant feed route tabs are absent');
const discovery = /<form\b[^>]*class="discovery-form"[\s\S]*?<\/form>/.exec(home)?.[0] ?? '';
const disclosure = /<details\b[^>]*class="filter-disclosure"[^>]*>/.exec(discovery)?.[0] ?? '';
check(disclosure.length > 0 && !/\bopen(?:=|\s|>)/.test(disclosure), 'Advanced filters start collapsed');
for (const name of ['category', 'sort', 'q', 'group', 'status', 'priority', 'type']) {
  check(discovery.includes(`name="${name}"`), `Discovery retains ${name}`);
}
check(!discovery.includes('name="offset"'), 'Applying discovery starts from the first page');
const { html: filtered } = await read('/?priority=high&sort=priority');
check(filtered.includes('active') && /<option value="high" selected="">/.test(filtered), 'Advanced filter state remains visible and selected');
const { html: announcements } = await read('/announcements?priority=high&type=issue&sort=priority');
check(!announcements.includes('id="filter-priority"') && !announcements.includes('id="filter-type"'), 'Announcements omit incompatible filters');
check(!announcements.includes('Reported priority:'), 'Announcements do not render issue priority');
for (const [path, heading, autocomplete, switchPath] of [
  ['/auth/login', 'Sign in to CampusFix', 'current-password', '/auth/sign-up'],
  ['/auth/sign-up', 'Join your campus community', 'new-password', '/auth/login'],
]) {
  const { html } = await read(path);
  check(html.includes(heading) && html.includes('class="auth-layout"'), `${path} uses the focused auth layout`);
  check(!html.includes('class="campus-shell"') && !html.includes('Campus notices'), `${path} has no feed context`);
  check(html.includes(autocomplete) && html.includes(`href="${switchPath}"`) && html.includes('Back to feed'), `${path} retains autocomplete and navigation`);
}
const { html: privateFeed } = await read('/my-posts');
check(privateFeed.includes('Sign in to view this feed.') && !privateFeed.includes('<article class="post-card'), 'Guest private feed stays guarded');
const fixture = await read('/ui-check?state=worst&persona=reviewer');
if (fixtureMode) {
  check(fixture.response.status === 200 && fixture.html.includes('Local UI check'), 'Development fixtures render');
  check(fixture.html.includes('<fieldset disabled="">'), 'Fixture writes are disabled');
  check(fixture.html.includes('Awaiting independent review') && !fixture.html.includes('> · pending<'), 'Restricted state labels have no orphan separator');
  check(fixture.html.includes('1,284') && fixture.html.includes('กรุณา') && fixture.html.includes('ကျောင်း'), 'Stress fixtures cover counts and multilingual descriptions');
  for (const state of ['demo', 'empty']) {
    const { html } = await read(`/ui-check?state=${state}&persona=owner`);
    check(html.includes(state === 'empty' ? 'No matching posts' : '1 Star of support') || (state === 'demo' && html.includes('Support · 1')), `${state} fixture renders`);
  }
} else {
  check(fixture.response.status === 404 || fixture.html.includes('NEXT_HTTP_ERROR_FALLBACK;404'), 'Production fixture route is denied');
  check(!fixture.html.includes('Local UI check') && !fixture.html.includes('Read-only fixture controls'), 'Production response contains no fixture UI');
}
console.log(`PASS: ${checks} read-only UI HTML checks (${fixtureMode ? 'development' : 'production'}). No visual, hydration, keyboard or mutation verification claimed.`);
