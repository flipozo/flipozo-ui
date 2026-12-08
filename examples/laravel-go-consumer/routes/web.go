package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/admin"
	authhandler "app/handlers/auth"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(guest *routing.Router) {
		guest.Get("/login", authhandler.ShowLogin).Name("login")
		guest.Post("/login", authhandler.Login)
	})

	route.Middleware(auth.Authenticate{}).Group(func(authed *routing.Router) {
		authed.Post("/logout", authhandler.Logout).Name("logout")

		authed.Get("/admin", admin.Dashboard).Name("admin.dashboard")
		authed.Get("/admin/users", admin.UsersIndex).Name("admin.users.index")
		authed.Get("/admin/users/create", admin.UsersCreate).Name("admin.users.create")
		authed.Post("/admin/users", admin.UsersStore).Name("admin.users.store")
		authed.Get("/admin/users/{user}/edit", admin.UsersEdit).Name("admin.users.edit")
		authed.Put("/admin/users/{user}", admin.UsersUpdate).Name("admin.users.update")
		authed.Delete("/admin/users/{user}", admin.UsersDestroy).Name("admin.users.destroy")
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
