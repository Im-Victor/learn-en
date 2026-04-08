# Agent 工作准则 (Agent Rules)

所有参与本项目开发的 AI Agent 必须严格遵守以下 Git 流程和开发规范。

## 1. 分支管理与代码同步 (Branch Management)

- **主分支保护**: `main` 分支禁止直接进行 `commit` 操作。所有变更必须通过特性分支或临时分支合并进入。
- **确认机制**: 所有的 `git push` 和 `gh pr create` (或类似创建 Pull Request 的操作) 必须在执行前获得用户的显式确认，或根据用户的直接指令执行。Agent 不得擅自推送代码或创建 PR。
- **PR 后的清理**: 在 Pull Request 合并到主分支后，Agent 需等待用户指令，随后执行以下操作：
    1. 切换到 `main` 分支: `git checkout main`
    2. 拉取最新代码: `git pull origin main`
    3. 删除已合并的本地分支: `git branch -d <branch-name>`

## 2. 版本发布流程 (Release Workflow)

当需要发布新版本时，必须遵循以下步骤：
1. **创建临时发布分支**: 从最新的 `main` 分支切出，命名规范为 `release/vX.Y.Z`。
2. **执行版本更新**:
    - 在发布分支上修改 `package.json` 中的版本号。
    - 在 `CHANGELOG.md` 中添加对应的更新记录。
3. **代码合并**: 将临时发布分支合并 (Merge) 回 `main` 分支。
4. **正式发布**:
    - 在 `main` 分支上打上版本标签 (Tag): `git tag vX.Y.Z`。
    - 将 `main` 分支及其标签推送到远程仓库: `git push origin main --tags`。

## 3. 开发规范 (Development Standards)

- **原子化提交**: 每次提交应仅包含一个逻辑改动，并编写清晰的提交信息。
- **测试优先**: 在提交或合并前，必须运行 `npm run test` 确保所有测试通过。
- **文档同步**: 新特性的引入必须伴随相应的 `specs` 或 `plans` 文档更新。
