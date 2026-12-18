<#
.SYNOPSIS
PowerShell runner for standalone skill repository mob-in-app-purchases-subscriptions.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/mob-in-app-purchases-subscriptions'
)

$ErrorActionPreference = 'Stop'
$SkillId = '082'
$SkillSlug = 'mob-in-app-purchases-subscriptions'
$RepoUrl = 'https://github.com/vbc-official/mob-in-app-purchases-subscriptions.git'

$RequiredInputs = @(
    @{ Field = 'Product Catalog'; Detail = 'Product IDs, subscription tiers, billing periods, intro offers, and grace periods.' },
    @{ Field = 'SDK Strategy'; Detail = 'Native StoreKit 2 + Play Billing v6+ or RevenueCat/Adapty wrapper.' },
    @{ Field = 'Backend Webhook Endpoints'; Detail = 'HTTPS endpoints for Apple App Store Server Notifications V2 and Google RTDN (Pub/Sub).' },
    @{ Field = 'Entitlement Rules'; Detail = 'Cross-platform sharing, family sharing, and offline grace-period caching rules.' }
)
$Checklist = @(
    'Store product configuration and localized paywall UI with Restore Purchases.',
    'Client purchase flow handling success, pending, cancelled, and interrupted transactions.',
    'Backend verification service + App Store V2 / Google RTDN webhook handlers.',
    'Sandbox test evidence covering purchase, renewal, grace period, and refund.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Implementing iOS StoreKit and Google Play Billing Subscriptions'
            Category = 'Mobile, Desktop & Extensions'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
