package admin

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UserQuery struct {
	Search string `query:"search"`
	Role   string `query:"role"`
	Status string `query:"status"`
	SortBy string `query:"sortBy"`
	SortDir string `query:"sortDir"`
}

type StoreUserForm struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Role     string `json:"role"`
	Status   string `json:"status"`
	Password string `json:"password"`
}

func (f *StoreUserForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Role, rule.Required, rule.In("admin", "editor", "viewer")),
		rule.Field(&f.Status, rule.Required, rule.In("active", "pending", "inactive")),
		rule.Field(&f.Password, rule.Required, rule.Min(8)),
	)
}

type UpdateUserForm struct {
	Name   string `json:"name"`
	Email  string `json:"email"`
	Role   string `json:"role"`
	Status string `json:"status"`
}

func (f *UpdateUserForm) Rules(existingID int64) validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().Ignore(existingID)),
		rule.Field(&f.Role, rule.Required, rule.In("admin", "editor", "viewer")),
		rule.Field(&f.Status, rule.Required, rule.In("active", "pending", "inactive")),
	)
}

var allowedUserSortColumns = map[string]string{
	"name":       "name",
	"email":      "email",
	"role":       "role",
	"status":     "status",
	"created_at": "created_at",
}

func UsersIndex(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}

	q, err := r.Query[UserQuery]()
	if err != nil {
		return web.Fail(err)
	}

	builder := model.Query[models.User]()
	if search := strings.TrimSpace(q.Search); search != "" {
		builder = builder.Where("name", "like", "%"+search+"%")
	}
	if q.Role != "" {
		builder = builder.Where("role", "=", q.Role)
	}
	if q.Status != "" {
		builder = builder.Where("status", "=", q.Status)
	}

	if col, ok := allowedUserSortColumns[q.SortBy]; ok {
		if strings.ToLower(q.SortDir) == "desc" {
			builder = builder.Latest(col)
		} else {
			builder = builder.OrderBy(col)
		}
	} else {
		builder = builder.Latest("id")
	}

	users, err := builder.OrderBy("id").Paginate(r, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Users/Index", inertia.Props{
		"users":   users,
		"filters": q,
	})
}

func UsersCreate(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Admin/Users/Form", inertia.Props{})
}

func UsersStore(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreUserForm]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:     form.Name,
		Email:    form.Email,
		Role:     form.Role,
		Status:   form.Status,
		Password: hashed,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "success", "User created successfully.")
	return web.RedirectRoute("admin.users.index")
}

func UsersEdit(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}

	target, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Users/Form", inertia.Props{
		"user": target,
	})
}

func UsersUpdate(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}

	target, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Bind[UpdateUserForm]()
	if err != nil {
		return web.Fail(err)
	}
	if _, err := validation.Validate(r, &form,
		rule.Field(&form.Name, rule.Required, rule.Max(255)),
		rule.Field(&form.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().Ignore(target.ID)),
		rule.Field(&form.Role, rule.Required, rule.In("admin", "editor", "viewer")),
		rule.Field(&form.Status, rule.Required, rule.In("active", "pending", "inactive")),
	); err != nil {
		return web.Fail(err)
	}

	target.Name = form.Name
	target.Email = form.Email
	target.Role = form.Role
	target.Status = form.Status

	if err := model.Save(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "success", "User updated successfully.")
	return web.RedirectRoute("admin.users.index")
}

func UsersDestroy(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteUser(&target)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "success", "User deleted.")
	return web.RedirectRoute("admin.users.index")
}
