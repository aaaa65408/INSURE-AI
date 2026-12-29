# Role matrix

| Capability | agent | reviewer | admin |
|---|---:|---:|---:|
| Read own profile | Yes | Yes | Yes |
| Update own display name | Yes | Yes | Yes |
| Read verified catalog | Yes | Yes | Yes |
| Read/manage restricted policy documents | No | Staff policy permits | Staff policy permits |
| Verify content (future API) | No | Yes | Yes |
| Manage user roles | No | No | Yes |
| Admin-only API | No | No | Yes |

Roles are read from `public.user_roles`. Never accept role names from request body,
query parameters, or user-editable metadata as authorization evidence.
