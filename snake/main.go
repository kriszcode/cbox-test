package main

import (
	"embed"
	"io/fs"
	"log"
	"net/http"
	"os"
)

//go:embed static
var static embed.FS

// newHandler a beágyazott statikus fájlokat (a játékot) szolgálja ki.
func newHandler() (http.Handler, error) {
	root, err := fs.Sub(static, "static")
	if err != nil {
		return nil, err
	}
	return http.FileServer(http.FS(root)), nil
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	handler, err := newHandler()
	if err != nil {
		log.Fatal(err)
	}

	addr := "0.0.0.0:" + port
	log.Printf("Snake: http://%s", addr)
	log.Fatal(http.ListenAndServe(addr, handler))
}
