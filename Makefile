CC = gcc
CFLAGS = -Wall -Wextra -std=c11 -O2

all: word_counter

word_counter: main.c
	$(CC) $(CFLAGS) main.c -o word_counter

test: tests/test_c_logic.c main.c
	$(CC) $(CFLAGS) tests/test_c_logic.c -o test_runner
	./test_runner

clean:
	rm -f word_counter word_counter.exe test_runner test_runner.exe
