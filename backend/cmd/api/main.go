// Command api runs the calculator HTTP server.
package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"github.com/davegj01/sezzle-calculator/internal/handler"
)

const defaultPort = "8080"

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	server := &http.Server{
		Addr:    ":" + port,
		Handler: handler.New(),
		// The zero value of each timeout means "no limit", which would let
		// slow or idle clients hold connections open forever.
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("starting server on port %s", port)
	// ListenAndServe blocks, and only returns if the server fails.
	log.Fatal(server.ListenAndServe())
}
