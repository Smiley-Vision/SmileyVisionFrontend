# admin-products

Administración de productos. `views/ManageProductsView.vue` es el hub: muestra una tarjeta por
sección. Cada acción del administrador vive en su propia carpeta bajo `sections/`.

```
admin-products/
  views/
    ManageProductsView.vue     # hub; la ÚNICA vista a nivel de módulo
  components/                  # compartidos por 2+ secciones
    ProductSearchPanel.vue     #   búsqueda + paginación; cada sección pinta sus tarjetas por slot
    ProductSearchCard.vue      #   tarjeta de producto (link con `to`, botón sin él)
    ProductItemSelector.vue    #   grid de ítems / series de mica a seleccionar
    SectionTabs.vue            #   pestañas de una vista; la vista guarda la activa en la URL
    ImagePickerButton.vue
    AdminProductActionIcon.vue
    ArchiveConfirmDialog.vue   #   confirmación con resumen para archivar (02, 04) y recuperar (05)
    ArchiveConfirmNote.vue     #   avisos de esa confirmación (y de otras vistas)
    HelpIconButton.vue         #   "i" junto al título que abre la ayuda de la sección
  composables/                 # compartidos por 2+ secciones
    useProductCatalog.ts       #   categorías, proveedores, variaciones
    useAdminProductSearch.ts   #   estado de ProductSearchPanel, guardado en la URL
    useArchivedToast.ts        #   aviso de archivado con "Deshacer" y "Ver en Archivados" (02 y 04)
    useProductItems.ts         #   carga un producto con sus ítems y la selección actual
  utils/countLabel.ts          #   "1 ítem", "3 ítems"...
  services/  interfaces/       # API y tipos del dominio producto, compartidos
  sections/
    01-create-product/         # /admin/products/create, /create/lenses-batch
    02-edit-product/           # /admin/products/modify, /modify/:id (?pestana=variantes elige pestaña)
    03-manage-inventory/       # /admin/products/availability, /availability/:id
    04-attributes-suppliers/   # /admin/products/attributes-suppliers (?categoria=<slug> elige pestaña)
    05-archived/               # /admin/products/archived y /archived/{all,products,attributes,suppliers} (filtros en la URL)
```

## Reglas

1. **Una sección = una carpeta `NN-nombre`** bajo `sections/`. El número fija el orden y coincide
   con el orden de las tarjetas del hub.
2. Dentro de una sección, las mismas subcarpetas que un módulo, solo las que necesite:
   `views/`, `components/`, `composables/`, `schemas/`, `services/`, `interfaces/`, `utils/`.
3. **Las vistas solo renderizan y conectan.** El estado y la lógica van en un composable de la
   sección (`useCreateProductForm`, `useEditProductItems`, `useProductInventory`...). Si una vista
   pasa de ~150 líneas, separa bloques en `components/`.
4. **Imports:** dentro de la propia sección, relativos (`../composables/...`); hacia lo compartido,
   absolutos (`@/modules/admin-products/...`). Una sección **no** importa de otra sección.
5. **Algo pasa a lo compartido** (`admin-products/components|composables|...`) cuando lo usan dos
   o más secciones, y no antes.
6. **Toda vista de sección se envuelve en `AdminPage`** (`@/modules/core/components/AdminPage.vue`),
   que da el ancho, los márgenes y el encabezado comunes del panel de administración. Su
   `breadcrumbs` parte de "Administración de productos" (con `to: { name: 'admin-products' }`),
   sigue con el nombre de la sección tal cual aparece en el hub y, en páginas de detalle, termina
   con el elemento actual (p. ej. `Administración de productos > Inventario > <producto>`).
7. **Nada de vistas "multimodo"** controladas por props de ruta. Si dos secciones comparten UI, se
   extrae un componente con slots/eventos y cada sección tiene su propia vista.

8. **Una vista que edita avisa antes de perder cambios:** `useUnsavedChanges` y
   `UnsavedChangesDialog` (en `core`).

## Agregar una sección

1. Crear `sections/NN-<nombre>/views/<Nombre>View.vue` (y lo demás que necesite).
2. Registrar sus rutas en `src/router/modules/adminProducts.routes.ts`, en un bloque
   `// NN · ...`. **El `name` debe empezar con `admin-products-`**: el guard global protege como
   admin toda ruta cuyo nombre empiece con `admin`.
3. Agregar su tarjeta a `sections` en `views/ManageProductsView.vue` (y su ícono en
   `AdminProductActionIcon.vue`). Una tarjeta sin `routeName` se muestra como "Próximamente";
   `isNew: true` le pone la etiqueta "Nuevo" una vez que tiene ruta.
