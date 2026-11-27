import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, FolderTree, Leaf, Pencil, Plus, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../../../context/StoreContext';
import {
  createCategory,
  deleteCategory,
  renameCategory,
} from '../../../services/categoryService';
import SearchBar from '../../../components/SearchBar';
import EmptyState from '../../../components/EmptyState';

export default function AdminCategories() {
  const {
    customCategories,
    products,
    setProducts,
    refreshCategories,
    showNotice,
  } = useStore();

  const [query, setQuery] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [replacementCategory, setReplacementCategory] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customCategories.filter((c) => !q || c.toLowerCase().includes(q));
  }, [customCategories, query]);

  async function handleAddCategory() {
    const result = await Swal.fire({
      title: 'Add a category',
      input: 'text',
      inputLabel: 'Category name',
      inputPlaceholder: 'e.g. Bridal Henna',
      showCancelButton: true,
      confirmButtonText: 'Add category',
      confirmButtonColor: '#294b38',
      background: '#fffdf7',
      color: '#294b38',
      inputValidator: (value) => {
        const cleaned = value?.trim();
        if (!cleaned) return 'Please enter a category name.';
        if (
          customCategories.some(
            (item) => item.toLowerCase() === cleaned.toLowerCase()
          )
        ) {
          return 'This category already exists.';
        }
        if (cleaned.length > 30) {
          return 'Keep the category name under 30 characters.';
        }
        return undefined;
      },
    });

    if (!result.isConfirmed) return;

    try {
      const created = await createCategory(result.value.trim());
      await refreshCategories();
      showNotice(`Category “${created.name}” added.`);
    } catch (err) {
      Swal.fire({
        title: 'Could not add category',
        text: err.message || 'Please try again.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    }
  }

  async function handleSaveRename(oldName) {
    const newName = editValue.trim();
    if (!newName || newName.length > 30) {
      Swal.fire({
        title: 'Invalid name',
        text: 'Enter a category name (1–30 characters).',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    if (
      customCategories.some(
        (item) =>
          item.toLowerCase() === newName.toLowerCase() && item !== oldName
      )
    ) {
      Swal.fire({
        title: 'Duplicate category',
        text: 'That category name already exists.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    if (newName === oldName) {
      setEditingCategory(null);
      return;
    }

    try {
      setSaving(true);
      await renameCategory(oldName, newName);
      setProducts((prev) =>
        prev.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
      );
      await refreshCategories();
      setEditingCategory(null);
      showNotice(`Renamed “${oldName}” to “${newName}”.`);
    } catch (err) {
      Swal.fire({
        title: 'Rename failed',
        text: err.message || 'Could not rename category.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    } finally {
      setSaving(false);
    }
  }

  function startDelete(catName) {
    const replacements = customCategories.filter((c) => c !== catName);
    const hasProducts = products.some((p) => p.category === catName);
    setReplacementCategory(hasProducts && replacements.length ? replacements[0] : '');
    setEditingCategory(null);
    setDeletingCategory(catName);
  }

  async function confirmDelete(catName) {
    const affected = products.filter((p) => p.category === catName);
    if (affected.length > 0 && !replacementCategory) {
      Swal.fire({
        title: 'Replacement required',
        text: 'Choose another category to move existing products into.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    try {
      setSaving(true);
      await deleteCategory(catName, replacementCategory);
      if (affected.length > 0) {
        setProducts((prev) =>
          prev.map((p) =>
            p.category === catName ? { ...p, category: replacementCategory } : p
          )
        );
      }
      await refreshCategories();
      setDeletingCategory(null);
      showNotice(`Category “${catName}” deleted.`);
    } catch (err) {
      Swal.fire({
        title: 'Delete failed',
        text: err.message || 'Could not delete category.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h2>Categories</h2>
          <p>
            Categories added here appear in the shop filters and product form.
          </p>
        </div>
        <button type="button" className="button dark" onClick={handleAddCategory}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="admin-toolbar">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search categories..."
          ariaLabel="Search categories"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories found"
          description="Add a category to organize your products."
          action={
            <button
              type="button"
              className="button dark"
              onClick={handleAddCategory}
            >
              <Plus size={16} /> Add Category
            </button>
          }
        />
      ) : (
        <div className="admin-category-grid">
          {filtered.map((item) => {
            const count = products.filter((p) => p.category === item).length;

            return (
              <div key={item} className="admin-card admin-category-card">
                {deletingCategory === item ? (
                  <div className="admin-category-inline-form">
                    <strong className="admin-error-text">
                      Delete “{item}”?
                    </strong>
                    {count > 0 ? (
                      <>
                        <small className="admin-muted">
                          {count} product(s) use this category. Move them to:
                        </small>
                        <select
                          value={replacementCategory}
                          onChange={(e) => setReplacementCategory(e.target.value)}
                          disabled={saving}
                        >
                          <option value="">Select replacement category</option>
                          {customCategories
                            .filter((c) => c !== item)
                            .map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                        </select>
                      </>
                    ) : (
                      <small className="admin-muted">
                        No products are assigned to this category.
                      </small>
                    )}
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="button dark admin-danger-fill"
                        disabled={saving}
                        onClick={() => confirmDelete(item)}
                      >
                        {saving ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        className="button outline"
                        disabled={saving}
                        onClick={() => setDeletingCategory(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : editingCategory === item ? (
                  <div className="admin-category-inline-form">
                    <label>
                      Rename category
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        maxLength={30}
                        disabled={saving}
                      />
                    </label>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="button dark"
                        disabled={saving}
                        onClick={() => handleSaveRename(item)}
                      >
                        <Check size={15} /> {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="button outline"
                        disabled={saving}
                        onClick={() => setEditingCategory(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="admin-category-info">
                      <span className="admin-kpi-icon">
                        <Leaf size={18} />
                      </span>
                      <div>
                        <strong>{item}</strong>
                        <small className="admin-muted">
                          {count} {count === 1 ? 'product' : 'products'}
                        </small>
                      </div>
                    </div>

                    <div className="admin-row-actions">
                      <Link
                        to={`/admin/categories/${encodeURIComponent(item)}`}
                        className="admin-icon-btn"
                        title="View category"
                        aria-label={`View ${item}`}
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        title="Rename category"
                        aria-label={`Rename ${item}`}
                        onClick={() => {
                          setDeletingCategory(null);
                          setEditingCategory(item);
                          setEditValue(item);
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        title="Delete category"
                        aria-label={`Delete ${item}`}
                        onClick={() => startDelete(item)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
