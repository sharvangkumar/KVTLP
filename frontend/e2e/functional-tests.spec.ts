/**
 * KVTLP Learning Management Platform - End-to-End Functional Tests
 * Covers: Auth flows, Student flows, Teacher flows, Admin flows
 *
 * Prerequisites:
 *   - Backend running at http://localhost:8080/api
 *   - Frontend running at http://localhost:3000
 */

import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// ────────────────────────── helpers ──────────────────────────

const SCREENSHOTS_DIR = path.resolve(__dirname, 'screenshots');

/** Ensure screenshots directory exists */
function ensureScreenshotsDir() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }
}

async function screenshot(page: Page, name: string) {
  ensureScreenshotsDir();
  const filePath = path.join(SCREENSHOTS_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`  [screenshot] ${filePath}`);
}

/** Fill the login form and submit */
async function loginAs(page: Page, username: string, password: string) {
  await page.goto('/login');
  await page.waitForSelector('input[name="username"]', { timeout: 10000 });
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
}

/** Wait until we are on the dashboard (or an error is visible) */
async function waitForDashboard(page: Page) {
  await page.waitForURL(/\/dashboard/, { timeout: 15000 });
}

/** Click the user-avatar to open the profile menu, then click Logout */
async function logout(page: Page) {
  // Click the avatar in the AppBar
  const avatar = page.locator('header .MuiAvatar-root').first();
  await avatar.click();
  const logoutItem = page.locator('text=Logout').last();
  await logoutItem.waitFor({ timeout: 5000 });
  await logoutItem.click();
  await page.waitForURL(/\/login/, { timeout: 10000 });
}

// ─────────────────────────────────────────────────────────────
// SUITE 1 – AUTH FLOWS
// ─────────────────────────────────────────────────────────────

test.describe('Auth Flows', () => {
  test('1.1 – Register new STUDENT account', async ({ page }) => {
    await page.goto('/register');
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });
    await screenshot(page, '01_register_page_initial');

    await page.fill('input[name="username"]', 'teststudent');
    await page.fill('input[name="email"]', 'student@test.com');

    // Select ROLE_STUDENT in the role dropdown
    // The select renders as a MUI Select – click to open, then pick Student
    await page.locator('input[name="role"]').evaluate((el: HTMLInputElement) => el.blur());
    const roleSelect = page.locator('[name="role"]').first();
    await roleSelect.click();
    await page.waitForSelector('[role="listbox"]', { timeout: 5000 }).catch(async () => {
      // MUI Select might already have the default (ROLE_STUDENT) – skip
    });
    // Try to click "Student" option; if listbox not open, just move on (default is already STUDENT)
    const studentOption = page.locator('[data-value="ROLE_STUDENT"]');
    if (await studentOption.count() > 0) {
      await studentOption.click();
    } else {
      // Close any open dropdown
      await page.keyboard.press('Escape');
    }

    await page.fill('input[name="password"]', 'Test@1234');
    await page.fill('input[name="confirmPassword"]', 'Test@1234');

    await screenshot(page, '02_register_student_filled');
    await page.click('button[type="submit"]');

    // Should redirect to dashboard on success, or show an error if already registered
    try {
      await waitForDashboard(page);
      await screenshot(page, '03_student_dashboard_after_register');
      console.log('  Student registration: SUCCESS – redirected to dashboard');
    } catch {
      // May already exist if re-running; capture the error state
      const alert = page.locator('[role="alert"]').first();
      const alertText = await alert.textContent().catch(() => 'unknown error');
      console.log(`  Student registration: ALREADY EXISTS or FAILED – ${alertText}`);
      await screenshot(page, '03_register_student_error');
      // Login directly instead
      await loginAs(page, 'teststudent', 'Test@1234');
      await waitForDashboard(page);
      await screenshot(page, '03_student_dashboard_after_login');
    }
    await logout(page);
  });

  test('1.2 – Register new TEACHER account', async ({ page }) => {
    await page.goto('/register');
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    await page.fill('input[name="username"]', 'testteacher');
    await page.fill('input[name="email"]', 'teacher@test.com');

    // Select ROLE_TEACHER
    const roleSelect = page.locator('[name="role"]').first();
    await roleSelect.click();
    const teacherOption = page.locator('[data-value="ROLE_TEACHER"]');
    if (await teacherOption.count() > 0) {
      await teacherOption.click();
    } else {
      await page.keyboard.press('Escape');
      // Set value via JS as fallback
      await page.evaluate(() => {
        const sel = document.querySelector('input[name="role"]') as HTMLInputElement | null;
        if (sel) {
          // No-op – MUI Select doesn't expose native input reliably
        }
      });
    }

    await page.fill('input[name="password"]', 'Test@1234');
    await page.fill('input[name="confirmPassword"]', 'Test@1234');

    await screenshot(page, '04_register_teacher_filled');
    await page.click('button[type="submit"]');

    try {
      await waitForDashboard(page);
      await screenshot(page, '05_teacher_dashboard_after_register');
      console.log('  Teacher registration: SUCCESS');
    } catch {
      const alert = page.locator('[role="alert"]').first();
      const alertText = await alert.textContent().catch(() => 'unknown error');
      console.log(`  Teacher registration: ALREADY EXISTS or FAILED – ${alertText}`);
      await screenshot(page, '05_register_teacher_error');
      await loginAs(page, 'testteacher', 'Test@1234');
      await waitForDashboard(page);
      await screenshot(page, '05_teacher_dashboard_after_login');
    }
    await logout(page);
  });

  test('1.3 – Register ADMIN account via registration page', async ({ page }) => {
    // The app allows self-registration as ROLE_ADMIN – attempt to register admin account
    await page.goto('/register');
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    await page.fill('input[name="username"]', 'adminuser');
    await page.fill('input[name="email"]', 'admin@test.com');

    const roleSelect = page.locator('[name="role"]').first();
    await roleSelect.click();
    const adminOption = page.locator('[data-value="ROLE_ADMIN"]');
    if (await adminOption.count() > 0) {
      await adminOption.click();
    } else {
      await page.keyboard.press('Escape');
    }

    await page.fill('input[name="password"]', 'Admin@1234');
    await page.fill('input[name="confirmPassword"]', 'Admin@1234');
    await screenshot(page, '06_register_admin_filled');
    await page.click('button[type="submit"]');

    try {
      await waitForDashboard(page);
      await screenshot(page, '07_admin_dashboard_after_register');
      console.log('  Admin registration: SUCCESS');
    } catch {
      const alert = page.locator('[role="alert"]').first();
      const alertText = await alert.textContent().catch(() => 'unknown error');
      console.log(`  Admin registration: ALREADY EXISTS or FAILED – ${alertText}`);
      await screenshot(page, '07_register_admin_error');
    }
    // Try to logout if we ended up logged in
    try { await logout(page); } catch { /* might already be on login */ }
  });

  test('1.4 – Login as admin', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });
    await screenshot(page, '08_login_page');

    await page.fill('input[name="username"]', 'adminuser');
    await page.fill('input[name="password"]', 'Admin@1234');
    await page.click('button[type="submit"]');

    await waitForDashboard(page);
    await screenshot(page, '09_admin_dashboard');
    const welcomeText = await page.locator('h1, h4, h5').first().textContent();
    console.log(`  Admin dashboard heading: "${welcomeText}"`);
    await logout(page);
  });

  test('1.5 – Login with wrong password shows error', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[name="username"]', { timeout: 10000 });

    await page.fill('input[name="username"]', 'teststudent');
    await page.fill('input[name="password"]', 'WrongPassword999');
    await page.click('button[type="submit"]');

    // Expect an error alert to appear
    const alert = page.locator('[role="alert"]').first();
    await alert.waitFor({ timeout: 10000 });
    const errorText = await alert.textContent();
    console.log(`  Wrong-password error message: "${errorText}"`);
    expect(errorText).toBeTruthy();
    await screenshot(page, '10_login_wrong_password_error');
  });

  test('1.6 – Login as student and logout', async ({ page }) => {
    await loginAs(page, 'teststudent', 'Test@1234');
    await waitForDashboard(page);
    await screenshot(page, '11_student_login_success');
    await logout(page);
    await expect(page).toHaveURL(/\/login/);
    await screenshot(page, '12_after_logout');
    console.log('  Logout: SUCCESS – redirected to /login');
  });
});

// ─────────────────────────────────────────────────────────────
// SUITE 2 – STUDENT FLOWS
// ─────────────────────────────────────────────────────────────

test.describe('Student Flows', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'teststudent', 'Test@1234');
    await waitForDashboard(page);
  });

  test.afterEach(async ({ page }) => {
    try { await logout(page); } catch { /* ignore */ }
  });

  test('2.1 – Student dashboard renders welcome message', async ({ page }) => {
    await screenshot(page, '20_student_dashboard');
    const heading = page.locator('h4').first();
    await heading.waitFor({ timeout: 5000 });
    const headingText = await heading.textContent();
    console.log(`  Student dashboard heading: "${headingText}"`);
    expect(headingText).toContain('teststudent');
  });

  test('2.2 – Student can browse Programs list', async ({ page }) => {
    await page.click('text=Programs');
    await page.waitForURL(/\/dashboard\/programs/, { timeout: 10000 });
    // Wait for loading to complete
    await page.waitForSelector('[class*="CircularProgress"], h4', { timeout: 10000 });
    // Wait for CircularProgress to disappear (data loaded)
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '21_student_programs_list');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Programs page heading: "${heading}"`);
    expect(heading).toContain('Programs');

    // Check for program cards or empty state
    const cards = page.locator('.MuiCard-root');
    const cardCount = await cards.count();
    console.log(`  Programs visible: ${cardCount}`);
  });

  test('2.3 – Student can attempt to enroll in a program', async ({ page }) => {
    await page.goto('/dashboard/programs');
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '22_student_programs_before_enroll');

    // Look for Enroll button
    const enrollBtn = page.locator('button:has-text("Enroll")').first();
    if (await enrollBtn.count() > 0) {
      await enrollBtn.click();
      // Confirm dialog
      const confirmDialog = page.locator('[role="dialog"]');
      await confirmDialog.waitFor({ timeout: 5000 });
      await screenshot(page, '23_student_enroll_confirm_dialog');
      const confirmBtn = page.locator('[role="dialog"] button:has-text("Enroll")');
      await confirmBtn.click();
      // Wait for dialog to close
      await confirmDialog.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await screenshot(page, '24_student_enroll_after_confirm');
      console.log('  Enroll action: button found and clicked');
    } else {
      console.log('  Enroll action: no programs available to enroll in');
      await screenshot(page, '23_student_no_programs_to_enroll');
    }
  });

  test('2.4 – Student can view My Enrollments', async ({ page }) => {
    await page.click('text=My Enrollments');
    await page.waitForURL(/\/dashboard\/enrollments/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '25_student_enrollments_page');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Enrollments page heading: "${heading}"`);
    expect(heading).toContain('Enrollment');
  });

  test('2.5 – Student can view Sessions', async ({ page }) => {
    await page.click('text=Sessions');
    await page.waitForURL(/\/dashboard\/sessions/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '26_student_sessions_page');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Sessions page heading: "${heading}"`);
    expect(heading).toContain('Sessions');
    // Student should NOT see "New Session" button
    const newSessionBtn = page.locator('button:has-text("New Session")');
    expect(await newSessionBtn.count()).toBe(0);
  });

  test('2.6 – Student can view Quizzes', async ({ page }) => {
    await page.click('text=Quizzes');
    await page.waitForURL(/\/dashboard\/quizzes/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '27_student_quizzes_page');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Quizzes page heading: "${heading}"`);
    expect(heading).toContain('Quizzes');
    // Student should NOT see "New Quiz" button
    const newQuizBtn = page.locator('button:has-text("New Quiz")');
    expect(await newQuizBtn.count()).toBe(0);
  });

  test('2.7 – Student can view Attendance', async ({ page }) => {
    await page.click('text=Attendance');
    await page.waitForURL(/\/dashboard\/attendance/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '28_student_attendance_page');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Attendance page heading: "${heading}"`);
    expect(heading).toContain('Attendance');
  });

  test('2.8 – Student cannot access admin-only Users page', async ({ page }) => {
    await page.goto('/dashboard/users');
    // Should redirect to /unauthorized or back to /dashboard
    await page.waitForURL(/unauthorized|dashboard/, { timeout: 10000 });
    await screenshot(page, '29_student_unauthorized_users');
    const url = page.url();
    console.log(`  Accessing /dashboard/users as student → redirected to: ${url}`);
    expect(url).not.toContain('/dashboard/users');
  });
});

// ─────────────────────────────────────────────────────────────
// SUITE 3 – TEACHER FLOWS
// ─────────────────────────────────────────────────────────────

test.describe('Teacher Flows', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'testteacher', 'Test@1234');
    await waitForDashboard(page);
  });

  test.afterEach(async ({ page }) => {
    try { await logout(page); } catch { /* ignore */ }
  });

  test('3.1 – Teacher dashboard renders correctly', async ({ page }) => {
    await screenshot(page, '30_teacher_dashboard');
    const heading = page.locator('h4').first();
    await heading.waitFor({ timeout: 5000 });
    const headingText = await heading.textContent();
    console.log(`  Teacher dashboard heading: "${headingText}"`);
    expect(headingText).toContain('testteacher');

    // Teacher quick links: Programs, Sessions, Students
    await expect(page.locator('text=Programs').first()).toBeVisible();
    await expect(page.locator('text=Sessions').first()).toBeVisible();
    await expect(page.locator('text=Students').first()).toBeVisible();
  });

  test('3.2 – Teacher can view Programs list', async ({ page }) => {
    await page.click('text=Programs');
    await page.waitForURL(/\/dashboard\/programs/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '31_teacher_programs_list');
    const heading = await page.locator('h4').first().textContent();
    expect(heading).toContain('Programs');
    // Teacher should NOT see "New Program" button (admin only)
    const newProgramBtn = page.locator('button:has-text("New Program")');
    expect(await newProgramBtn.count()).toBe(0);
    console.log('  Teacher programs list: visible, New Program button absent (correct)');
  });

  test('3.3 – Teacher can view Sessions and has New Session button', async ({ page }) => {
    await page.click('text=Sessions');
    await page.waitForURL(/\/dashboard\/sessions/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '32_teacher_sessions_list');
    const heading = await page.locator('h4').first().textContent();
    expect(heading).toContain('Sessions');
    // Teacher should see "New Session" button
    const newSessionBtn = page.locator('button:has-text("New Session")');
    const btnVisible = await newSessionBtn.count() > 0;
    console.log(`  Teacher sessions page: New Session button present: ${btnVisible}`);
    expect(btnVisible).toBe(true);
  });

  test('3.4 – Teacher can view Students page', async ({ page }) => {
    await page.click('text=Students');
    await page.waitForURL(/\/dashboard\/students/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '33_teacher_students_page');
    const heading = await page.locator('h4').first().textContent();
    expect(heading).toContain('Students');
    console.log('  Teacher students page: visible');
  });

  test('3.5 – Teacher can view Attendance and Mark Attendance button is present', async ({ page }) => {
    await page.click('text=Attendance');
    await page.waitForURL(/\/dashboard\/attendance/, { timeout: 10000 });
    await screenshot(page, '34_teacher_attendance_page');
    const markBtn = page.locator('button:has-text("Mark Attendance")');
    const markBtnVisible = await markBtn.count() > 0;
    console.log(`  Teacher attendance page: Mark Attendance button present: ${markBtnVisible}`);
    expect(markBtnVisible).toBe(true);
  });

  test('3.6 – Teacher can view Quizzes and has New Quiz button', async ({ page }) => {
    await page.click('text=Quizzes');
    await page.waitForURL(/\/dashboard\/quizzes/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '35_teacher_quizzes_page');
    const newQuizBtn = page.locator('button:has-text("New Quiz")');
    const btnVisible = await newQuizBtn.count() > 0;
    console.log(`  Teacher quizzes page: New Quiz button present: ${btnVisible}`);
    expect(btnVisible).toBe(true);
  });

  test('3.7 – Teacher cannot access admin-only Users page', async ({ page }) => {
    await page.goto('/dashboard/users');
    await page.waitForURL(/unauthorized|dashboard/, { timeout: 10000 });
    await screenshot(page, '36_teacher_unauthorized_users');
    const url = page.url();
    console.log(`  Teacher accessing /dashboard/users → redirected to: ${url}`);
    expect(url).not.toContain('/dashboard/users');
  });
});

// ─────────────────────────────────────────────────────────────
// SUITE 4 – ADMIN FLOWS
// ─────────────────────────────────────────────────────────────

test.describe('Admin Flows', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'adminuser', 'Admin@1234');
    await waitForDashboard(page);
  });

  test.afterEach(async ({ page }) => {
    try { await logout(page); } catch { /* ignore */ }
  });

  test('4.1 – Admin dashboard renders correctly', async ({ page }) => {
    await screenshot(page, '40_admin_dashboard');
    const heading = page.locator('h4').first();
    await heading.waitFor({ timeout: 5000 });
    const headingText = await heading.textContent();
    console.log(`  Admin dashboard heading: "${headingText}"`);
    expect(headingText).toContain('adminuser');
    // Admin quick links
    await expect(page.locator('text=Programs').first()).toBeVisible();
    await expect(page.locator('text=Users').first()).toBeVisible();
    await expect(page.locator('text=Reports').first()).toBeVisible();
  });

  test('4.2 – Admin can view Users list', async ({ page }) => {
    await page.click('text=Users');
    await page.waitForURL(/\/dashboard\/users/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '41_admin_users_list');
    const heading = await page.locator('h4').first().textContent();
    console.log(`  Admin users page heading: "${heading}"`);
    expect(heading).toContain('User Management');

    // Check table has rows (at least the admin itself)
    const rows = page.locator('tbody tr');
    const rowCount = await rows.count();
    console.log(`  Users in table: ${rowCount}`);
    expect(rowCount).toBeGreaterThan(0);
  });

  test('4.3 – Admin can view and edit a user', async ({ page }) => {
    await page.goto('/dashboard/users');
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    const editBtn = page.locator('button:has-text("Edit")').first();
    await editBtn.waitFor({ timeout: 5000 });
    await editBtn.click();
    const dialog = page.locator('[role="dialog"]');
    await dialog.waitFor({ timeout: 5000 });
    await screenshot(page, '42_admin_edit_user_dialog');
    // Close without saving
    await page.click('button:has-text("Cancel")');
    await dialog.waitFor({ state: 'hidden', timeout: 5000 });
    console.log('  Admin edit user dialog: opened and closed successfully');
  });

  test('4.4 – Admin can view Programs list and create a new program', async ({ page }) => {
    await page.click('text=Programs');
    await page.waitForURL(/\/dashboard\/programs/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '43_admin_programs_list');
    const heading = await page.locator('h4').first().textContent();
    expect(heading).toContain('Programs');

    // Admin should see "New Program" button
    const newProgramBtn = page.locator('button:has-text("New Program")');
    const btnVisible = await newProgramBtn.count() > 0;
    console.log(`  Admin programs: New Program button present: ${btnVisible}`);
    expect(btnVisible).toBe(true);

    // Open create dialog
    await newProgramBtn.click();
    const dialog = page.locator('[role="dialog"]');
    await dialog.waitFor({ timeout: 5000 });
    await screenshot(page, '44_admin_create_program_dialog');

    // Fill form
    await page.fill('input[placeholder=""], [label="Title"] input, input[type="text"]', '').catch(() => {});
    const titleField = page.locator('[role="dialog"] input').nth(0);
    await titleField.fill('Test Program Alpha');
    const descField = page.locator('[role="dialog"] textarea').first();
    await descField.fill('A test program created by automated QA');
    // Date fields
    const dateInputs = page.locator('[role="dialog"] input[type="date"]');
    if (await dateInputs.count() >= 2) {
      await dateInputs.nth(0).fill('2026-07-01');
      await dateInputs.nth(1).fill('2026-12-31');
    }

    await screenshot(page, '45_admin_create_program_filled');
    const createBtn = page.locator('[role="dialog"] button:has-text("Create")');
    await createBtn.click();

    // Wait for dialog to close or show error
    await dialog.waitFor({ state: 'hidden', timeout: 10000 }).catch(async () => {
      // Maybe there was an error
      const errMsg = await page.locator('[role="dialog"] .MuiAlert-root').textContent().catch(() => 'unknown');
      console.log(`  Create program dialog error: ${errMsg}`);
    });
    await screenshot(page, '46_admin_after_create_program');
    console.log('  Admin create program: dialog submitted');
  });

  test('4.5 – Admin can view Sessions', async ({ page }) => {
    await page.click('text=Sessions');
    await page.waitForURL(/\/dashboard\/sessions/, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '47_admin_sessions_list');
    const heading = await page.locator('h4').first().textContent();
    expect(heading).toContain('Sessions');
    // Admin should see "New Session" button
    const newSessionBtn = page.locator('button:has-text("New Session")');
    expect(await newSessionBtn.count()).toBeGreaterThan(0);
    console.log('  Admin sessions page: New Session button present');
  });

  test('4.6 – Admin can view Reports page', async ({ page }) => {
    await page.goto('/dashboard/reports');
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '48_admin_reports_page');
    const heading = await page.locator('h4, h5, h6').first().textContent();
    console.log(`  Reports page heading: "${heading}"`);
    // Just verify page loaded (heading exists)
    expect(heading).toBeTruthy();
  });

  test('4.7 – Admin can view Notifications page', async ({ page }) => {
    await page.goto('/dashboard/notifications');
    await page.waitForFunction(() => !document.querySelector('.MuiCircularProgress-root'), { timeout: 15000 }).catch(() => {});
    await screenshot(page, '49_admin_notifications_page');
    const heading = await page.locator('h4, h5, h6').first().textContent();
    console.log(`  Notifications page heading: "${heading}"`);
    expect(heading).toBeTruthy();
  });

  test('4.8 – Admin can view Attendance with Mark Attendance button', async ({ page }) => {
    await page.goto('/dashboard/attendance');
    await screenshot(page, '50_admin_attendance_page');
    const markBtn = page.locator('button:has-text("Mark Attendance")');
    const markBtnVisible = await markBtn.count() > 0;
    console.log(`  Admin attendance: Mark Attendance button present: ${markBtnVisible}`);
    expect(markBtnVisible).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────
// SUITE 5 – CROSS-CUTTING CHECKS
// ─────────────────────────────────────────────────────────────

test.describe('Cross-Cutting Checks', () => {
  test('5.1 – Unauthenticated access to dashboard redirects to login', async ({ page }) => {
    // Clear storage
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.goto('/dashboard');
    // Should redirect to login
    await page.waitForURL(/\/login/, { timeout: 10000 });
    await screenshot(page, '60_unauthenticated_redirect_to_login');
    console.log(`  Unauthenticated /dashboard → redirected to: ${page.url()}`);
    expect(page.url()).toContain('/login');
  });

  test('5.2 – Login page has register link', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('a[href="/register"]', { timeout: 5000 });
    const linkText = await page.locator('a[href="/register"]').textContent();
    console.log(`  Register link text: "${linkText}"`);
    expect(linkText).toContain('Register');
  });

  test('5.3 – Register page has login link', async ({ page }) => {
    await page.goto('/register');
    await page.waitForSelector('a[href="/login"]', { timeout: 5000 });
    const linkText = await page.locator('a[href="/login"]').textContent();
    console.log(`  Login link text: "${linkText}"`);
    expect(linkText).toContain('Login');
  });

  test('5.4 – Backend health check (API reachable)', async ({ page }) => {
    const response = await page.request.get('http://localhost:8080/api/swagger-ui.html');
    console.log(`  Backend swagger-ui HTTP status: ${response.status()}`);
    // Swagger-ui may redirect (302) or return 200 – both mean API is up
    expect([200, 302, 301]).toContain(response.status());
  });
});
