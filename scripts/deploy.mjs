// Đưa thư mục dist/ lên nhánh gh-pages của kho GitHub (GitHub Pages phục vụ từ nhánh đó).
// Chạy: npm run deploy  (tự build trước). Cần đã có remote "origin" và quyền đẩy lên kho.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const sh = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('Chưa có dist/index.html. Chạy npm run build trước.');
const remote = sh('git remote get-url origin');
const name = sh('git config user.name');
const email = sh('git config user.email');

fs.writeFileSync(path.join(dist, '.nojekyll'), ''); // để GitHub Pages phục vụ nguyên trạng, không qua Jekyll
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
sh('git init -q -b gh-pages', dist);
sh(`git config user.name "${name}"`, dist);
sh(`git config user.email "${email}"`, dist);
sh('git add -A', dist);
sh('git commit -q -m "Deploy wiki"', dist);
execSync(`git push -f "${remote}" gh-pages`, { cwd: dist, stdio: 'inherit' });
fs.rmSync(path.join(dist, '.git'), { recursive: true, force: true });
console.log('Đã đẩy dist/ lên nhánh gh-pages. Trang cập nhật sau khoảng một phút.');
