.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara825 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara825 demo

grafico:
	./bin/ara825 grafico > assets/grafico.svg

serve:
	./bin/ara825 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara825 grafico > /tmp/ara825-grafico-check.svg
	diff assets/grafico.svg /tmp/ara825-grafico-check.svg
	./bin/ara825 demo > /dev/null

clean:
	rm -rf node_modules dist
