package admin

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Dashboard(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageAdmin()); err != nil {
		return web.Fail(err)
	}

	totalUsers, err := model.Query[models.User]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	activeUsers, err := model.Query[models.User]().Where("status", "=", "active").Count(r)
	if err != nil {
		return web.Fail(err)
	}

	adminUsers, err := model.Query[models.User]().Where("role", "=", "admin").Count(r)
	if err != nil {
		return web.Fail(err)
	}

	pendingUsers, err := model.Query[models.User]().Where("status", "=", "pending").Count(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Dashboard", inertia.Props{
		"title": "Dashboard",
		"stats": map[string]any{
			"totalUsers":   totalUsers,
			"activeUsers":  activeUsers,
			"adminUsers":   adminUsers,
			"pendingUsers": pendingUsers,
		},
	})
}
