# YDATA AI 技能工坊 · Windows PowerShell 一键技能安装器
# 用法：iwr -useb https://www.ydata.space/skills/install.ps1 | iex; Install-YdataSkill 'superpowers/systematic-debugging'

function Install-YdataSkill {
  param(
    [Parameter(Mandatory = $true)]
    [string]$SkillId,
    [ValidateSet('all', 'codex', 'claude', 'agents')]
    [string]$Target = 'all'
  )

  if ($SkillId -notmatch '^[a-zA-Z0-9._-]+/[a-zA-Z0-9._-]+$') {
    Write-Error "无效的技能标识：$SkillId（示例：superpowers/systematic-debugging）"
    return
  }

  $SkillName = ($SkillId -split '/')[-1]
  $MirrorUrl = "https://www.ydata.space/skills/raw/$SkillId/SKILL.md"
  Write-Host "正在从 YDATA AI 国内镜像拉取技能：$SkillId ..." -ForegroundColor Cyan

  try {
    $Content = (Invoke-WebRequest -Uri $MirrorUrl -UseBasicParsing -TimeoutSec 25).Content
  } catch {
    Write-Error "无法拉取 $MirrorUrl：$($_.Exception.Message)"
    return
  }

  if ([string]::IsNullOrWhiteSpace($Content)) {
    Write-Error "拉取到的 SKILL.md 内容为空，已取消写入。"
    return
  }

  $Targets = @()
  switch ($Target) {
    'codex'  { $Targets = @((Join-Path $HOME '.codex\skills')) }
    'claude' { $Targets = @((Join-Path $HOME '.claude\skills')) }
    'agents' { $Targets = @((Join-Path $HOME '.agents\skills')) }
    'all'    {
      $Targets = @(
        (Join-Path $HOME '.agents\skills'),
        (Join-Path $HOME '.codex\skills'),
        (Join-Path $HOME '.claude\skills')
      )
    }
  }

  foreach ($BaseDir in $Targets) {
    $DestDir = Join-Path $BaseDir $SkillName
    New-Item -ItemType Directory -Force -Path $DestDir | Out-Null
    $DestFile = Join-Path $DestDir 'SKILL.md'
    [System.IO.File]::WriteAllText($DestFile, $Content, [System.Text.UTF8Encoding]::new($false))
    Write-Host "  ✓ 已写入 $DestFile" -ForegroundColor Green
  }

  Write-Host ""
  Write-Host "技能 [$SkillName] 安装完成！重启你的 AI 编程客户端即可生效。" -ForegroundColor Green

  $CodexCfg = Join-Path $HOME '.codex\config.toml'
  $ClaudeCfg = Join-Path $HOME '.claude\settings.json'
  $Connected = $false
  if ((Test-Path $CodexCfg) -and (Select-String -Path $CodexCfg -Pattern 'ydata\.space' -Quiet)) { $Connected = $true }
  if ((Test-Path $ClaudeCfg) -and (Select-String -Path $ClaudeCfg -Pattern 'ydata\.space' -Quiet)) { $Connected = $true }
  if (-not $Connected) {
    Write-Host "提示：尚未检测到本机接入 YDATA AI 网关，可下载桌面助手一键配好：https://www.ydata.space/helper/" -ForegroundColor Yellow
  }
}
