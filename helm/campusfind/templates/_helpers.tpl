{{/* Base name for every resource: <release>-campusfind, or just <release> if it already contains "campusfind". */}}
{{- define "campusfind.fullname" -}}
{{- if contains .Chart.Name .Release.Name -}}
{{- .Release.Name | trunc 50 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 50 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{/* Labels put on every resource. */}}
{{- define "campusfind.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: campusfind
{{- end -}}

{{/* Selector labels for one component: include "campusfind.selector" (dict "ctx" . "component" "backend") */}}
{{- define "campusfind.selector" -}}
app.kubernetes.io/name: campusfind
app.kubernetes.io/instance: {{ .ctx.Release.Name }}
app.kubernetes.io/component: {{ .component }}
{{- end -}}
